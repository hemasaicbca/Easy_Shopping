import { pageQuery } from '../services/pagination.js';
import { Order, User } from '../models/index.js';
import Payment from '../models/Payment.js';
import CheckoutControl from '../models/CheckoutControl.js';
import { getAnalytics } from './analyticsController.js';
import { escapeRegex } from './productController.js';
import { requestError } from '../services/orders.js';

export const getDashboardTelemetry = async (_req, res) => {
  const [analytics, hubs, control] = await Promise.all([
    getAnalytics(),
    User.aggregate([
      { $match: { role: 'warehouse', hubName: { $type: 'string', $ne: '' } } },
      { $group: { _id: '$hubName', staff: { $sum: 1 }, activeStaff: { $sum: { $cond: ['$isActive', 1, 0] } } } },
      { $sort: { _id: 1 } }
    ]),
    CheckoutControl.findById('platform')
  ]);
  res.json({ ...analytics, regionalHubs: hubs.map(({ _id, staff, activeStaff }) => ({ name: _id, staff, activeStaff })), checkoutPaused: control?.paused || false });
};

export const getAllUsers = async (req, res) => {
  const users = await pageQuery(User.find().select('name email role phone storeName hubName status createdAt').sort({ createdAt: -1, _id: 1 }), req.query);
  res.json({ count: users.length, users });
};

export const getAllOrders = async (req, res) => {
  const { status, search } = req.query;
  const filter = {};
  if (typeof status === 'string' && status !== 'all') filter.orderStatus = new RegExp(`^${escapeRegex(status.slice(0, 60))}$`, 'i');
  if (typeof search === 'string' && search.trim()) {
    const term = new RegExp(escapeRegex(search.trim().slice(0, 120)), 'i');
    filter.$or = ['orderNumber', 'customerName', 'customerEmail'].map(field => ({ [field]: term }));
  }
  const orders = await pageQuery(Order.find(filter).sort({ createdAt: -1, _id: 1 }), req.query);
  res.json({ count: orders.length, orders });
};

export const toggleUserStatus = async (req, res) => {
  if (req.params.id === req.user._id) throw requestError(400, 'You cannot suspend your own account.');
  const user = await User.findOneAndUpdate({ _id: req.params.id }, [
    { $set: { isActive: { $not: ['$isActive'] } } },
    { $set: { status: { $cond: ['$isActive', 'Active', 'Suspended'] } } }
  ], { returnDocument: 'after', updatePipeline: true });
  if (!user) throw requestError(404, 'User not found.');
  res.json({ message: `User status changed to ${user.status}.`, user });
};

export async function setCheckoutControl(req, res) {
  if (typeof req.body.paused !== 'boolean') throw requestError(400, 'Select a checkout state.');
  const state = await CheckoutControl.findByIdAndUpdate('platform', {
    paused: req.body.paused, updatedBy: req.user._id
  }, { upsert: true, returnDocument: 'after' });
  res.json({ checkoutPaused: state.paused });
}

export async function exportPaymentAudit(_req, res) {
  res.type('text/csv').attachment('easy-shopping-simulated-payment-audit.csv');
  res.write('order_id,method,status,amount,mode,created_at\r\n');
  const csv = value => `"${String(value ?? '').replace(/^[=+@-]/, "'$&").replaceAll('"', '""')}"`;
  for await (const payment of Payment.find().sort({ createdAt: -1 }).lean().cursor()) {
    const values = [payment.orderId, payment.method, payment.status, payment.amount, payment.mode, payment.createdAt?.toISOString()];
    res.write(values.map(csv).join(',') + '\r\n');
  }
  res.end();
}
