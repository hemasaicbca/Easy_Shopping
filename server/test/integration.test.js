import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import smtp from 'smtp-server';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { User, Order, Product, Return } from '../src/models/index.js';
import Notification from '../src/models/Notification.js';
import Payment from '../src/models/Payment.js';
import InventoryMovement from '../src/models/InventoryMovement.js';
import { migrateLegacyData } from '../src/seed/migrate.js';
import { createMailTransport, processNotification, renderOrderEmail } from '../src/services/email.js';

const listen = server => new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(0, '127.0.0.1', resolve);
});
const close = server => new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
const origin = () => new URL(process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:3000').origin;
const address = { street: '12 Test Road', city: 'Pune', state: 'Maharashtra', postalCode: '411001', country: 'India', phone: '+91 90000 00000' };

test('MongoDB migration and Easy Shopping order, inventory, email and role workflows', { timeout: 120000 }, async t => {
  const database = `easy_shopping_qa_${randomBytes(8).toString('hex')}`;
  process.env.MONGODB_DB_NAME = database;
  const messages = [];
  const recipients = [];
  let rejectNext = true;
  const smtpServer = new smtp.SMTPServer({
    disabledCommands: ['STARTTLS', 'AUTH'], authOptional: true, logger: false,
    onData(stream, session, done) {
      let body = '';
      stream.on('data', bytes => { body += bytes.toString(); });
      stream.on('end', () => {
        if (rejectNext) {
          rejectNext = false;
          return done(Object.assign(new Error('Sandbox temporarily unavailable'), { responseCode: 451 }));
        }
        messages.push(body);
        recipients.push(...session.envelope.rcptTo.map(({ address }) => address));
        return done();
      });
    }
  });
  await listen(smtpServer);
  t.after(() => close(smtpServer));
  Object.assign(process.env, {
    EMAIL_HOST: '127.0.0.1', EMAIL_PORT: String(smtpServer.server.address().port), EMAIL_REQUIRE_TLS: 'false',
    EMAIL_FROM: 'orders@example.test', EMAIL_SUPPORT: 'support@example.test', EMAIL_USER: '', EMAIL_PASS: '',
    GOOGLE_CLIENT_ID: '', GOOGLE_CLIENT_SECRET: '', FACEBOOK_APP_ID: '', FACEBOOK_APP_SECRET: ''
  });

  await connectDB();
  assert.equal(mongoose.connection.name, database);
  t.after(async () => {
    try {
      if (mongoose.connection.name === database && /^easy_shopping_qa_[0-9a-f]{16}$/.test(database)) {
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  });
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => close(server));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, { method = 'GET', cookie, body, code = 200, headers = {}, redirect = 'follow' } = {}) => {
    const response = await fetch(`${base}/api${path}`, {
      method, redirect,
      headers: { Origin: origin(), ...(cookie ? { Cookie: cookie } : {}), ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const data = response.headers.get('content-type')?.includes('json') ? await response.json() : await response.text();
    assert.equal(response.status, code, `${method} ${path} -> ${JSON.stringify(data)}`);
    return { data, headers: response.headers };
  };
  const password = `Qa-${randomUUID()}`;
  const username = role => `${role}@example.test`;
  const register = async role => {
    const response = await call('/auth/register', { method: 'POST', body: {
      name: role, email: username(role), password, role: role === 'seller' || role === 'other-seller' ? 'seller' : 'customer'
    }, code: 201 });
    assert.match(response.headers.get('set-cookie'), /HttpOnly/i);
    assert.equal(response.data.token, undefined);
    assert.equal(response.data.user.password, undefined);
    return { id: response.data.user.id, cookie: response.headers.get('set-cookie').split(';')[0] };
  };

  await t.test('health, legacy validation and idempotent migration', async () => {
    assert.equal((await call('/health')).data.status, 'online');
    assert.equal((await call('/health/db')).data.status, 'ready');
    const first = await migrateLegacyData();
    const second = await migrateLegacyData();
    assert.deepEqual(first.map(row => row.after), [5, 6, 20, 5, 20]);
    assert.ok(first.every(row => row.before === 0));
    assert.ok(second.every(row => row.before === row.after));
    assert.equal(await Return.countDocuments({ sellerId: { $exists: true } }), 5);
  });

  const customer = await register('customer');
  const seller = await register('seller');
  const other = await register('other-seller');
  const warehouse = await register('warehouse');
  const admin = await register('admin');
  await User.updateOne({ _id: warehouse.id }, { role: 'warehouse', hubName: 'QA Hub' });
  await User.updateOne({ _id: admin.id }, { role: 'admin' });

  await t.test('password, suspended and expired sessions, CSRF and OAuth callback validation', async () => {
    await call('/auth/me', { cookie: customer.cookie });
    await call('/auth/login', { method: 'POST', code: 401, body: { email: username('customer'), password: 'wrong-password' } });
    const loggedIn = await call('/auth/login', { method: 'POST', body: { email: username('customer'), password } });
    assert.equal(loggedIn.data.user.id, customer.id);
    await call('/auth/register', { method: 'POST', code: 409, body: { name: 'Duplicate', email: username('customer').toUpperCase(), password } });
    await call('/auth/register', { method: 'POST', code: 400, body: { name: 'Blocked role', email: 'blocked@example.test', password, role: 'admin' } });
    await call('/auth/login', { method: 'POST', code: 400, body: { email: { $ne: '' }, password } });
    const expired = jwt.sign({ id: customer.id }, process.env.JWT_SECRET, { issuer: 'easy-shopping', audience: 'easy-shopping-api', expiresIn: -1 });
    await call('/auth/me', { code: 401, cookie: `es_session=${expired}` });
    await call('/orders/seller/orders', { cookie: customer.cookie, code: 403 });
    await call('/auth/logout', { method: 'POST', cookie: customer.cookie, code: 403, headers: { Origin: 'https://disallowed.example.test' } });
    assert.match((await call('/auth/logout', { method: 'POST', cookie: customer.cookie, code: 204 })).headers.get('set-cookie'), /es_session=;/);
    await call('/admin/users', { cookie: customer.cookie, code: 403 });
    const switched = await call(`/admin/users/${customer.id}/toggle-status`, { method: 'PATCH', cookie: admin.cookie });
    assert.equal(switched.data.user.isActive, false);
    assert.equal(switched.data.user.password, undefined);
    await call('/auth/me', { cookie: customer.cookie, code: 401 });
    await call(`/admin/users/${customer.id}/toggle-status`, { method: 'PATCH', cookie: admin.cookie });
    await call('/auth/me', { cookie: customer.cookie });
    assert.deepEqual((await call('/auth/social/providers')).data.providers, []);
    await call('/auth/social/google', { code: 503 });
    process.env.GOOGLE_CLIENT_ID = 'qa-client-id';
    process.env.GOOGLE_CLIENT_SECRET = 'qa-client-secret';
    assert.deepEqual((await call('/auth/social/providers')).data.providers, ['google']);
    const begin = await call('/auth/social/google', { code: 302, redirect: 'manual' });
    const consent = new URL(begin.headers.get('location'));
    assert.equal(consent.hostname, 'accounts.google.com');
    assert.equal(consent.searchParams.get('code_challenge_method'), 'S256');
    assert.ok(consent.searchParams.get('nonce'));
    const stateCookie = begin.headers.get('set-cookie').split(';')[0];
    assert.match(stateCookie, /^es_oauth=s%3A/);
    const mismatched = await call('/auth/social/google/callback?state=wrong&code=wrong', { cookie: stateCookie, code: 302, redirect: 'manual' });
    assert.match(mismatched.headers.get('location'), /\/login\?social=failed$/);
    process.env.GOOGLE_CLIENT_ID = '';
    process.env.GOOGLE_CLIENT_SECRET = '';

    await call('/auth/social/facebook', { code: 404 });
    await call('/auth/social/facebook/callback?state=bad&code=bad', { code: 404 });
    await call('/auth/me', { method: 'PATCH', cookie: customer.cookie, body: { phone: address.phone, address, role: 'admin' } });
    assert.equal((await call('/auth/me', { cookie: customer.cookie })).data.user.role, 'customer');
  });

  const createProduct = async (name, cookie, stock) => (await call('/products', {
    method: 'POST', cookie, code: 201, body: { name, price: 250, originalPrice: '', stock, category: 'Fashion' }
  })).data.product;
  const first = await createProduct('QA Seller One', seller.cookie, 3);
  const second = await createProduct('QA Seller Two', other.cookie, 1);
  const last = await createProduct('QA Last Unit', seller.cookie, 1);
  await t.test('catalogue filtering, pagination, inventory ownership and stock conflict', async () => {
    const { data } = await call('/products?category=fashion&search=QA&limit=2&page=2');
    assert.equal(data.total, 3);
    assert.equal(data.products.length, 1);
    assert.equal((await call(`/products/${first.id}`)).data.product.availability, 'In stock');
    assert.equal((await call('/products?search=.*')).data.total, 0);
    assert.ok((await call('/products/seller/my-products', { cookie: seller.cookie })).data.products.every(product => product.sellerId === seller.id));
    await call(`/products/${first.id}`, { method: 'PATCH', cookie: other.cookie, body: { stock: 9 }, code: 404 });
    await call(`/products/${first.id}`, { method: 'PATCH', cookie: seller.cookie, body: { stock: 4, expectedStock: 3, sellerId: other.id } });
    assert.equal((await Product.findById(first.id)).sellerId, seller.id);
    await call(`/warehouse/inventory/${first.id}`, { method: 'PATCH', cookie: warehouse.cookie, body: { stock: 3, expectedStock: 4 } });
    await call(`/warehouse/inventory/${first.id}`, { method: 'PATCH', cookie: warehouse.cookie, body: { stock: 8, expectedStock: 4 }, code: 409 });
    assert.equal((await call('/warehouse/inventory?search=QA', { cookie: warehouse.cookie })).data.total, 3);
  });

  const checkout = async (items, key, code = 201, cartRevision) => (await call('/orders/checkout', {
    method: 'POST', code, cookie: customer.cookie, headers: { 'Idempotency-Key': key },
    body: { items, cartRevision, shippingAddress: address, paymentMethod: 'COD' }
  })).data.order;
  const line = (product, quantity = 1) => ({ productId: product.id, quantity });
  const step = async (path, cookie, code = 200, body) => (await call(path, { method: 'PATCH', cookie, code, body })).data.order;
  let order;
  let cancelled;
  await t.test('cart migration and checkout, seller privacy, warehouse lifecycle and returns', async () => {
    const imported = await call('/cart/import', { method: 'POST', cookie: customer.cookie, body: { items: [line(first)], legacy: true } });
    const repeat = await call('/cart/import', { method: 'POST', cookie: customer.cookie, body: { items: [line(first, 3)], legacy: true } });
    assert.deepEqual(imported.data, repeat.data);
    const saved = await call('/cart', { method: 'PUT', cookie: customer.cookie, body: {
      revision: imported.data.revision, items: [line(first, 2), line(second)]
    } });
    const cart = (await call('/cart', { cookie: customer.cookie })).data;
    assert.deepEqual(cart, saved.data);
    await call('/cart', { method: 'PUT', cookie: customer.cookie, body: { revision: 0, items: [] }, code: 409 });
    const key = randomUUID();
    await checkout(cart.items, key, 409, cart.revision - 1);
    order = await checkout(cart.items, key, 201, cart.revision);
    const estimatedDelivery = order.deliveryDetails.estimatedDelivery;
    assert.equal(Date.parse(estimatedDelivery) - Date.parse(order.createdAt), 7 * 86400000);
    const retried = await checkout(cart.items, key, 201, cart.revision);
    assert.equal(retried.id, order.id);
    assert.equal(retried.deliveryDetails.estimatedDelivery, estimatedDelivery);
    assert.deepEqual((await call('/cart', { cookie: customer.cookie })).data.items, []);
    await checkout([line(first)], key, 409);
    assert.equal(await Payment.countDocuments({ orderId: order.id }), 1);
    assert.equal(await Notification.countDocuments({ orderId: order.id }), 1);
    assert.equal((await Product.findById(first.id)).stock, 1);
    assert.equal((await Product.findById(second.id)).stock, 0);

    const vendorOrder = (await call(`/orders/${order.id}`, { cookie: seller.cookie })).data.order;
    assert.deepEqual(vendorOrder.items.map(item => item.productId), [first.id]);
    assert.equal(vendorOrder.subtotal, 500);
    await step(`/warehouse/orders/${order.id}/pack`, warehouse.cookie, 409);
    assert.equal((await step(`/orders/${order.id}/confirm`, seller.cookie)).orderStatus, 'Placed');
    assert.equal((await step(`/orders/${order.id}/confirm`, other.cookie)).orderStatus, 'Confirmed');
    assert.equal((await step(`/orders/${order.id}/confirm`, other.cookie)).orderStatus, 'Confirmed');
    assert.equal((await step(`/orders/${order.id}/handover`, other.cookie)).orderStatus, 'Confirmed');
    assert.equal((await step(`/orders/${order.id}/handover`, seller.cookie)).orderStatus, 'Handed to Warehouse');
    assert.ok((await call('/warehouse/orders?status=Handed%20to%20Warehouse', { cookie: warehouse.cookie })).data.orders.some(item => item.id === order.id));
    const warehouseOrder = `/warehouse/orders/${order.id}`;
    assert.equal((await step(`${warehouseOrder}/receive`, warehouse.cookie)).orderStatus, 'Received');
    assert.equal((await step(`${warehouseOrder}/pack`, warehouse.cookie)).orderStatus, 'Packed');
    assert.equal((await step(`${warehouseOrder}/dispatch`, warehouse.cookie, 200, {
      agentName: 'QA Courier', courierCompany: 'QA Carrier', trackingNumber: 'QA-AWB-001'
    })).orderStatus, 'Dispatched');
    assert.equal((await step(`${warehouseOrder}/advance-delivery`, warehouse.cookie, 200, { nextStatus: 'Out for Delivery' })).orderStatus, 'Out for Delivery');
    assert.equal((await step(`${warehouseOrder}/advance-delivery`, warehouse.cookie, 200, { nextStatus: 'Delivered' })).orderStatus, 'Delivered');
    const tracked = (await call('/orders/my-orders', { cookie: customer.cookie })).data.orders.find(item => item.id === order.id);
    assert.equal(tracked.deliveryDetails.trackingNumber, 'QA-AWB-001');
    assert.equal(tracked.deliveryDetails.estimatedDelivery, estimatedDelivery);
    assert.ok(tracked.deliveryDetails.deliveredAt);
    assert.equal(tracked.statusHistory.length, 8);
    assert.ok(tracked.statusHistory.every(entry => entry.updatedBy));
    assert.equal(tracked.statusHistory.at(-1).previousStatus, 'Out for Delivery');

    const reqReturn = { orderId: order.id, productId: first.id, reason: 'Damaged', comments: 'QA' };
    const response = await call('/orders/returns', { method: 'POST', cookie: customer.cookie, body: reqReturn, code: 201 });
    await call('/orders/returns', { method: 'POST', cookie: customer.cookie, body: reqReturn, code: 409 });
    const returnId = response.data.returnRequest.id;
    await step(`/orders/returns/${returnId}`, other.cookie, 409, { status: 'Approved' });
    await step(`/orders/returns/${returnId}`, seller.cookie, 200, { status: 'Approved' });
    assert.equal((await Return.findById(returnId)).status, 'Approved');
  });

  await t.test('simultaneous checkout, cancellation restoration and real dashboard analytics', async () => {
    const outcomes = await Promise.all([randomUUID(), randomUUID()].map(key => fetch(`${base}/api/orders/checkout`, {
      method: 'POST', headers: { Origin: origin(), Cookie: customer.cookie, 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify({ items: [line(last)], shippingAddress: address })
    })));
    assert.deepEqual(outcomes.map(response => response.status).sort(), [201, 409]);
    cancelled = (await outcomes.find(response => response.status === 201).json()).order;
    assert.equal((await Product.findById(last.id)).stock, 0);
    await step(`/orders/${cancelled.id}/cancel`, customer.cookie);
    await step(`/orders/${cancelled.id}/cancel`, customer.cookie);
    assert.equal((await Product.findById(last.id)).stock, 1);
    assert.equal(await InventoryMovement.countDocuments({ productId: last.id, orderId: cancelled.id }), 2);
    assert.equal((await Payment.findOne({ orderId: cancelled.id })).status, 'Cancelled');
    const analytics = (await call('/orders/seller/analytics', { cookie: seller.cookie })).data;
    assert.equal(analytics.metrics.ordersCount, 2);
    assert.equal(analytics.metrics.gmv, 500);
    assert.equal(analytics.metrics.cancelledOrders, 1);
    assert.equal(analytics.bestSellers[0].units, 2);
    const telemetry = (await call('/admin/telemetry', { cookie: admin.cookie })).data;
    assert.equal(telemetry.metrics.ordersCount, 22);
    assert.ok(telemetry.regionalHubs.some(hub => hub.name === 'QA Hub'));
    const audit = await call('/admin/payment-audit', { cookie: admin.cookie });
    assert.match(audit.data, /simulated/);
    await call('/admin/checkout-control', { method: 'PATCH', cookie: admin.cookie, body: { paused: true } });
    await checkout([line(last)], randomUUID(), 409);
    await call('/admin/checkout-control', { method: 'PATCH', cookie: admin.cookie, body: { paused: false } });
    const unused = await createProduct('QA Archive', seller.cookie, 2);
    await call(`/products/${unused.id}`, { method: 'DELETE', cookie: seller.cookie });
    await call(`/products/${unused.id}`, { code: 404 });
    assert.ok(await Product.exists({ _id: unused.id, archived: true }));
    assert.equal((await Order.findById(order.id)).orderStatus, 'Delivered');
  });

  await t.test('every status notification, SMTP acceptance and temporary failure retry', async () => {
    await Order.updateOne({ _id: order.id }, { $set: { customerEmail: 'outdated@example.test' } });
    await Notification.updateMany({ orderId: order.id }, {
      $set: { 'payload.customerEmail': 'outdated@example.test' }
    });
    const transport = createMailTransport();
    assert.equal(await processNotification(transport), true);
    const pendingRetry = await Notification.findOne({ state: 'pending', attempts: 1 });
    assert.ok(pendingRetry);
    assert.equal(pendingRetry.failureCode, 'smtp_451');
    assert.equal(messages.length, 0);
    await Notification.updateOne({ _id: pendingRetry._id }, { nextAttempt: new Date(0) });
    for (let count = 0; count < 12 && await processNotification(transport); count++) {}
    assert.equal(messages.length, 10);
    assert.deepEqual(recipients, Array(10).fill(username('customer')));
    assert.ok(messages.some(message => message.includes('Order confirmation') && message.includes('Estimated delivery')));
    assert.equal(await Notification.countDocuments({ state: 'accepted' }), 10);
    assert.equal(await Notification.countDocuments({ orderId: cancelled.id, status: 'Cancelled' }), 1);
    assert.equal(await Notification.countDocuments({ orderId: order.id, status: 'Confirmed' }), 1);
    assert.equal(await processNotification(transport), false);
    for (const title of ['Order confirmation', 'Order confirmed', 'Order processing', 'Order received at the warehouse',
      'Order packed', 'Order dispatched', 'Out for delivery', 'Delivery confirmation', 'Order cancelled']) {
      assert.ok(messages.some(message => message.includes(title)), title);
    }
    const template = renderOrderEmail('Placed', {
      customerName: '<name>', orderNumber: 'QA', createdAt: new Date(), totalAmount: 100, items: []
    });
    assert.match(template.html, /&lt;name&gt;/);
  });
  await t.test('SMTP password reset invalidates prior sessions and consumes the token', async () => {
    const previousCount = messages.length;
    await call('/auth/password/forgot', { method: 'POST', code: 202, body: { email: username('customer') } });
    for (let elapsed = 0; messages.length === previousCount && elapsed < 100; elapsed++) {
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    assert.equal(messages.length, previousCount + 1);
    const decoded = messages.at(-1).replace(/=\r?\n/g, '').replace(/=3D/g, '=');
    const token = /#reset=([\w-]{43})/.exec(decoded)?.[1];
    assert.ok(token);
    const newPassword = `New-${randomUUID()}`;
    await call('/auth/password/reset', { method: 'POST', body: { token, password: newPassword } });
    await call('/auth/password/reset', { method: 'POST', code: 400, body: { token, password: newPassword } });
    await call('/auth/me', { cookie: customer.cookie, code: 401 });
    await call('/auth/login', { method: 'POST', code: 401, body: { email: username('customer'), password } });
    await call('/auth/login', { method: 'POST', body: { email: username('customer'), password: newPassword } });
  });

});
