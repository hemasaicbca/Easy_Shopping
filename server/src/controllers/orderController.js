import delivery from '../../../src/config/delivery.json' with { type: 'json' };
import { pageQuery } from '../services/pagination.js';
import { createHash, randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { Order, Product, Return } from '../models/index.js';
import Cart from '../models/Cart.js';
import CheckoutControl from '../models/CheckoutControl.js';
import InventoryMovement from '../models/InventoryMovement.js';
import Payment from '../models/Payment.js';
import { ORDER_STATUSES as STATUS, PAYMENT_METHODS, PAYMENT_STATUSES } from '../config/constants.js';
import { enqueueStatus, requestError, sellerOrderView, transitionOrder } from '../services/orders.js';

export const createOrder = async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'UPI', cartRevision } = req.body;
  const customer = req.user;
  if (!Array.isArray(items) || !items.length || items.length > 100) {
    throw requestError(400, 'Include between 1 and 100 cart items.');
  }
  if (!Object.values(PAYMENT_METHODS).includes(paymentMethod)) throw requestError(400, 'Invalid payment method.');
  const address = {};
  for (const field of ['street', 'city', 'state', 'postalCode', 'country', 'phone']) {
    const value = shippingAddress?.[field] ?? customer.address?.[field] ?? '';
    if (typeof value !== 'string' || value.length > 200) throw requestError(400, 'Invalid shipping address.');
    address[field] = value.trim();
  }
  if (!address.street || !address.city || !address.postalCode) throw requestError(400, 'Complete the shipping address.');
  const quantities = new Map();
  for (const item of items) {
    const productId = item?.productId ?? item?._id;
    const quantity = (quantities.get(productId) || 0) + item?.quantity;
    if (typeof productId !== 'string' || !Number.isSafeInteger(item?.quantity) || item.quantity < 1 || quantity > 999) {
      throw requestError(400, 'Invalid product or quantity.');
    }
    quantities.set(productId, quantity);
  }
  const key = req.get('Idempotency-Key');
  if (key && !/^[a-zA-Z0-9_-]{8,100}$/.test(key)) throw requestError(400, 'Invalid checkout identifier.');
  if (cartRevision !== undefined && (!Number.isSafeInteger(cartRevision) || cartRevision < 0)) {
    throw requestError(400, 'Invalid shopping bag revision.');
  }
  const orderNumber = `ES-${randomBytes(10).toString('hex').toUpperCase()}`;
  const fingerprint = createHash('sha256')
    .update(JSON.stringify([[...quantities].sort(), address, paymentMethod])).digest('hex');
  const originalOrder = async session => {
    if (!key) return null;
    const query = Order.findOne({ customerId: customer._id, checkoutKey: key }).select('+checkoutFingerprint');
    const prior = await (session ? query.session(session) : query);
    if (prior?.checkoutFingerprint && prior.checkoutFingerprint !== fingerprint) {
      throw requestError(409, 'This checkout identifier already belongs to a different order.');
    }
    return prior;
  };
  const commit = () => mongoose.connection.transaction(async session => {
    const existing = await originalOrder(session);
    if (existing) return existing;
    if (cartRevision !== undefined) {
      const cart = await Cart.findOne({ _id: customer._id, revision: cartRevision }).session(session);
      if (!cart || cart.items.length !== quantities.size ||
          !cart.items.every(item => quantities.get(item.productId) === item.quantity)) {
        throw requestError(409, 'Your shopping bag changed. Review it before checking out.');
      }
      cart.items = [];
      cart.revision++;
      await cart.save({ session });
    }
    if ((await CheckoutControl.findById('platform').session(session))?.paused) {
      throw requestError(409, 'Checkout is temporarily paused. Please try again later.');
    }
    const products = await Product.find({ _id: { $in: [...quantities.keys()] }, archived: { $ne: true } }).session(session);
    if (products.length !== quantities.size) throw requestError(404, 'A product in the cart is unavailable.');
    const orderItems = products.map(product => {
      const quantity = quantities.get(product._id);
      if (product.stock < quantity) throw requestError(409, `Insufficient inventory for ${product.name}.`);
      return {
        productId: product._id, name: product.name, price: product.price, quantity,
        image: product.images[0], sellerId: product.sellerId, sellerName: product.sellerName
      };
    });
    const reservation = await Product.bulkWrite(orderItems.map(item => ({
      updateOne: {
        filter: { _id: item.productId, stock: { $gte: item.quantity }, archived: { $ne: true } },
        update: { $inc: { stock: -item.quantity } }
      }
    })), { session });
    if (reservation.matchedCount !== orderItems.length) throw requestError(409, 'Stock changed. Please review your cart.');
    const subtotal = orderItems.reduce((total, item) => total + Math.round(item.price * 100) * item.quantity, 0) / 100;
    const tax = Math.round(subtotal * 0.05);
    const shippingFee = subtotal >= 1500 ? 0 : 50;
    const totalAmount = subtotal + tax + shippingFee;
    const placedAt = new Date();
    const estimatedDelivery = new Date(placedAt.getTime() + delivery.estimatedDeliveryDays * 86400000);
    const [created] = await Order.create([{
      orderNumber, customerId: customer._id, customerName: customer.name, customerEmail: customer.email,
      checkoutKey: key, checkoutFingerprint: key ? fingerprint : undefined, items: orderItems, shippingAddress: address, paymentMethod,
      paymentStatus: PAYMENT_STATUSES.COMPLETED, subtotal, tax, shippingFee, totalAmount,
      orderStatus: STATUS.PLACED, createdAt: placedAt, deliveryDetails: { estimatedDelivery },
      statusHistory: [{ status: STATUS.PLACED, timestamp: placedAt, updatedBy: customer._id, note: 'Order placed.' }]
    }], { session });
    await InventoryMovement.insertMany(orderItems.map(item => ({
      orderId: created._id, productId: item.productId, actorId: customer._id, delta: -item.quantity, reason: 'checkout'
    })), { session });
    await Payment.create([{ orderId: created._id, method: paymentMethod, status: created.paymentStatus, amount: totalAmount }], { session });
    await enqueueStatus(created, session);
    return created;
  });
  let order;
  try {
    order = await commit();
  } catch (error) {
    if (error.code !== 11000 || !(order = await originalOrder())) throw error;
  }
  return res.status(201).json({ message: 'Order placed successfully.', order });
};

export const getCustomerOrders = async (req, res) => {
  const orders = await pageQuery(Order.find({ customerId: req.user._id }).sort({ createdAt: -1, _id: 1 }), req.query);
  res.json({ count: orders.length, orders });
};

export const getOrderById = async (req, res) => {
  const id = req.params.id;
  const order = await Order.findOne({ $or: [{ _id: id }, { orderNumber: id }] }).select('+confirmedSellers +handedOverSellers');
  if (!order) throw requestError(404, 'Order not found.');
  const user = req.user;
  if (user.role === 'seller' && order.items.some(item => item.sellerId === user._id)) {
    return res.json({ order: sellerOrderView(order, user._id) });
  }
  if (order.customerId !== user._id && user.role !== 'admin' && user.role !== 'warehouse') {
    throw requestError(403, 'You cannot view this order.');
  }
  return res.json({ order });
};

export const getSellerOrders = async (req, res) => {
  const orders = await pageQuery(Order.find({ 'items.sellerId': req.user._id }).select('+confirmedSellers +handedOverSellers').sort({ createdAt: -1, _id: 1 }), req.query);
  res.json({ count: orders.length, orders: orders.map(order => sellerOrderView(order, req.user._id)) });
};

const change = (from, to, note) => async (req, res) => {
  const order = await transitionOrder({ id: req.params.id, actor: req.user, from, to, note });
  res.json({ message: order.orderStatus === to ? `Order status updated to ${to}.` : 'Seller step saved. Waiting for the other sellers.', order: req.user.role === 'seller' ? sellerOrderView(order, req.user._id) : order });
};

export const sellerConfirmOrder = change([STATUS.PLACED], STATUS.CONFIRMED, 'Order confirmed by seller.');
export const sellerHandoverOrder = change([STATUS.CONFIRMED], STATUS.HANDED_TO_WAREHOUSE, 'Order handed to the warehouse.');
export const cancelOrder = change([STATUS.PLACED, STATUS.CONFIRMED], STATUS.CANCELLED, 'Order cancelled before warehouse handover.');

export const createReturnRequest = async (req, res) => {
  const { orderId, productId, reason, comments = '' } = req.body;
  if (![orderId, productId, reason, comments].every(value => typeof value === 'string' && value.length <= 2000) || !reason.trim()) {
    throw requestError(400, 'Select an item and enter a return reason.');
  }
  const order = await Order.findById(orderId);
  if (!order) throw requestError(404, 'Order not found.');
  if (order.customerId !== req.user._id) throw requestError(403, 'You cannot return this order.');
  if (order.orderStatus !== STATUS.DELIVERED) throw requestError(409, 'Only delivered items can be returned.');
  const item = order.items.find(entry => entry.productId === productId);
  if (!item) throw requestError(400, 'The item is outside this order.');
  const returnRequest = await Return.create({
    orderId, productId, reason, comments, orderNumber: order.orderNumber, sellerId: item.sellerId,
    customerId: order.customerId, customerName: order.customerName, customerEmail: order.customerEmail
  });
  res.status(201).json({ message: 'Return request submitted.', returnRequest });
};

export const getReturns = async (req, res) => {
  const user = req.user;
  const filter = { customer: { customerId: user._id }, seller: { sellerId: user._id }, admin: {} }[user.role];
  if (!filter) throw requestError(403, 'You cannot view returns.');
  const returns = await pageQuery(Return.find(filter).sort({ createdAt: -1, _id: 1 }), req.query);
  res.json({ count: returns.length, returns });
};

export const updateReturnStatus = async (req, res) => {
  const { status } = req.body;
  if (!['Approved', 'Rejected'].includes(status)) throw requestError(400, 'Select Approved or Rejected.');
  const filter = { _id: req.params.id };
  if (req.user.role === 'seller') filter.sellerId = req.user._id;
  const returnRequest = await Return.findOneAndUpdate({ ...filter, status: 'Pending' }, { status }, { returnDocument: 'after' });
  if (!returnRequest) throw requestError(409, 'No accessible pending return matches this request.');
  res.json({ message: 'Return request updated.', returnRequest });
};
