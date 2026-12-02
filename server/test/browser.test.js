import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync } from 'node:fs';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import bcrypt from 'bcryptjs';
import express from 'express';
import mongoose from 'mongoose';
import { chromium } from 'playwright-core';
import app from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { Order, Product, Return, User } from '../src/models/index.js';
import Notification from '../src/models/Notification.js';
import { catalogue } from '../src/seed/catalogue.js';

const build = fileURLToPath(new URL('../../build/', import.meta.url));
const browserPath = process.env.CHROMIUM_PATH || [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/chromium', '/usr/bin/google-chrome'
].find(existsSync);

test('storefront browser checkout, seller and warehouse fulfillment, tracking and return', { timeout: 100000 }, async t => {
  assert.ok(browserPath, 'Set CHROMIUM_PATH to a locally installed Chromium browser.');
  assert.ok(existsSync(path.join(build, 'index.html')), 'Build with REACT_APP_API_URL=/api before running the browser suite.');
  const dbName = `easy_shopping_qa_${randomBytes(8).toString('hex')}`;
  process.env.MONGODB_DB_NAME = dbName;
  await connectDB();
  assert.equal(mongoose.connection.name, dbName);
  t.after(async () => {
    try {
      if (mongoose.connection.name === dbName && /^easy_shopping_qa_[0-9a-f]{16}$/.test(dbName)) {
        await mongoose.connection.dropDatabase();
      }
    } finally {
      await mongoose.disconnect();
    }
  });
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));

  const site = express();
  site.use(express.static(build));
  site.get(/^(?!\/api(?:\/|$)).*/, (_req, res) => res.sendFile(path.join(build, 'index.html')));
  site.use(app);
  const server = site.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); });
  const base = `http://127.0.0.1:${server.address().port}`;
  process.env.FRONTEND_URL = base;
  const password = `QA-${randomUUID()}`;
  const hash = await bcrypt.hash(password, 10);
  const [seller, warehouse, admin] = await User.create([
    { name: 'Browser Seller', email: 'seller@example.test', password: hash, role: 'seller' },
    { name: 'Browser Warehouse', email: 'warehouse@example.test', password: hash, role: 'warehouse', hubName: 'QA Hub' },
    { name: 'Browser Administrator', email: 'admin@example.test', password: hash, role: 'admin' }
  ]);
  const item = await Product.create({ ...catalogue[0], sellerId: seller._id, sellerName: seller.name, stock: 2 });

  const browser = await chromium.launch({ executablePath: browserPath, headless: true, timeout: 15000 });
  t.after(() => browser.close());
  const errors = [];
  async function open() {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(12000);
    page.setDefaultNavigationTimeout(10000);
    return page;
  }
  async function signIn(user) {
    const page = await open();
    await page.goto(`${base}/login`, { waitUntil: 'domcontentloaded' });
    await page.getByLabel('Email Address').fill(user.email);
    await page.getByLabel('Password', { exact: true }).fill(password);
    await page.getByRole('button', { name: 'Sign In to Portal' }).click();
    await page.waitForURL(`**/${user.role}/dashboard`);
    return page;
  }

  const customer = await open();
  await customer.goto(`${base}/register`, { waitUntil: 'domcontentloaded' });
  await customer.getByPlaceholder('Ananya Roy').fill('Browser Customer');
  await customer.getByPlaceholder('name@example.com').fill('customer@example.test');
  await customer.getByPlaceholder('Minimum 8 characters').fill(password);
  await customer.getByRole('button', { name: 'Complete Registration' }).click();
  await customer.waitForURL('**/orders');
  await customer.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await customer.getByRole('link', { name: item.name, exact: true }).first().waitFor();
  await customer.goto(`${base}/products?category=Skincare&search=Hyaluronic`, { waitUntil: 'domcontentloaded' });
  await customer.getByRole('link', { name: item.name, exact: true }).click();
  await customer.waitForURL(`**/products/${item._id}`);
  const photo = customer.getByRole('img', { name: /Representative photo/ });
  await photo.waitFor();
  await customer.waitForFunction(() => [...document.images].some(image => image.alt.startsWith('Representative photo') && image.naturalWidth > 0));
  await Promise.all([
    customer.waitForResponse(response => response.url().endsWith('/api/cart') && response.request().method() === 'PUT' && response.ok()),
    customer.getByRole('button', { name: 'Add to Shopping Bag' }).click()
  ]);
  await customer.goto(`${base}/cart`, { waitUntil: 'domcontentloaded' });
  await customer.getByRole('button', { name: 'Proceed to Checkout' }).click();
  await customer.getByLabel('Street / Apartment / Landmark').fill('10 Browser Test Street');
  await customer.getByLabel('City', { exact: true }).fill('Pune');
  await customer.getByLabel('State', { exact: true }).fill('Maharashtra');
  await customer.getByLabel('Postal / PIN Code').fill('411001');
  await customer.getByLabel('Contact Phone').fill('+91 90000 00000');
  await customer.getByRole('button', { name: 'Authorize & Place Order' }).click();
  await customer.waitForURL('**/orders');
  const placed = await Order.findOne({ 'items.productId': item._id });
  assert.ok(placed);
  assert.deepEqual((await (await customer.request.get(`${base}/api/cart`)).json()).items, []);
  assert.equal(placed.orderStatus, 'Placed');

  const sellerPage = await signIn(seller);
  await sellerPage.goto(`${base}/seller/orders`, { waitUntil: 'domcontentloaded' });
  await sellerPage.getByRole('button', { name: 'Confirm & Prepare Parcel' }).click();
  await sellerPage.getByRole('button', { name: 'Forward to Warehouse Fulfillment' }).click();
  await sellerPage.getByText('Fulfillment in progress at Warehouse Hub').waitFor();
  const warehousePage = await signIn(warehouse);
  await warehousePage.getByRole('button', { name: 'Receive & Verify Barcode' }).click();
  await warehousePage.getByRole('button', { name: 'Complete Quality Packing' }).click();
  await warehousePage.getByRole('button', { name: 'Assign Pilot & Dispatch' }).click();
  await warehousePage.getByLabel('Assigned Delivery Pilot Name & ID').fill('Browser Test Driver');
  await warehousePage.getByLabel('Carrier tracking reference').fill('QA-BROWSER-TRACKING');
  await warehousePage.getByRole('button', { name: 'Confirm Dispatch' }).click();
  await warehousePage.getByRole('button', { name: 'Mark Out for Delivery' }).click();
  await warehousePage.getByRole('button', { name: 'Confirm Handover (Delivered)' }).click();
  await warehousePage.getByText('Final Delivery Completed', { exact: false }).waitFor();

  try {
    await customer.getByText('QA-BROWSER-TRACKING', { exact: true }).waitFor();
  } catch (error) {
    const response = await customer.request.get(`${base}/api/orders/my-orders`);
    const result = await response.json();
    t.diagnostic(`Customer path ${new URL(customer.url()).pathname}, orders HTTP ${response.status()}, tracking ${result.orders?.[0]?.deliveryDetails?.trackingNumber}, UI errors ${JSON.stringify(errors)}, page ${(await customer.locator('body').innerText()).slice(0, 850)}`);
    throw error;
  }
  await customer.getByRole('button', { name: 'Request a return' }).click();
  await customer.getByRole('button', { name: 'Submit Request' }).click();
  await customer.getByText(/return request successfully submitted/i).waitFor();
  assert.equal(await Return.countDocuments({ orderId: placed._id }), 1);
  assert.equal((await Order.findById(placed._id)).orderStatus, 'Delivered');
  assert.equal((await Product.findById(item._id)).stock, 1);
  assert.equal(await Notification.countDocuments({ orderId: placed._id }), 8);

  const adminPage = await signIn(admin);
  await adminPage.getByRole('heading', { name: 'Executive Telemetry & Hub Integrity' }).waitFor();
  await adminPage.getByText('0 pending · 1 delivered · 0 cancelled', { exact: true }).waitFor();
  await sellerPage.goto(`${base}/seller/returns`, { waitUntil: 'domcontentloaded' });
  await sellerPage.getByRole('button', { name: 'Approve Return' }).click();
  await sellerPage.getByText('Approved', { exact: true }).waitFor();
  const routes = [
    [customer, '/profile', 'Customer Profile'],
    [sellerPage, '/seller/products', 'Product Catalogue & Inventory'],
    [sellerPage, '/seller/analytics', 'Merchant Sales & Operations Analytics'],
    [warehousePage, '/warehouse/incoming', 'QA Hub'],
    [warehousePage, '/warehouse/packing', 'QA Hub'],
    [warehousePage, '/warehouse/dispatch', 'QA Hub'],
    [adminPage, '/admin/users', 'User Accounts & Role Governance'],
    [adminPage, '/admin/orders', 'Platform-Wide Order Monitoring & Audit']
  ];
  for (const [page, route, heading] of routes) {
    await page.goto(`${base}${route}`, { waitUntil: 'domcontentloaded' });
    await page.getByRole('heading', { name: heading, exact: true }).waitFor();
    assert.equal(new URL(page.url()).pathname, route);
  }
  const mobile = await open();
  await mobile.setViewportSize({ width: 390, height: 844 });
  await mobile.goto(`${base}/login`, { waitUntil: 'domcontentloaded' });
  await mobile.getByRole('button', { name: 'Sign In to Portal' }).waitFor();
  assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  assert.deepEqual(errors, []);
});
