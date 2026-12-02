import { pageQuery } from '../services/pagination.js';
import { Order } from '../models/index.js';
import { ORDER_STATUSES as STATUS } from '../config/constants.js';
import { requestError, transitionOrder } from '../services/orders.js';

const queue = {
  incoming: STATUS.HANDED_TO_WAREHOUSE, received: STATUS.RECEIVED,
  packing: STATUS.PACKED, dispatched: STATUS.DISPATCHED,
  outForDelivery: STATUS.OUT_FOR_DELIVERY, delivered: STATUS.DELIVERED
};

export const getWarehouseOrders = async (req, res) => {
  const statuses = Object.values(queue);
  const requested = typeof req.query.status === 'string' ? req.query.status.toLowerCase() : 'all';
  const filters = {
    all: statuses,
    'dispatch-queue': [STATUS.PACKED, STATUS.DISPATCHED, STATUS.OUT_FOR_DELIVERY]
  };
  const filter = Object.hasOwn(filters, requested) ? filters[requested] : statuses.filter(status => status.toLowerCase() === requested);
  const [orders, counts] = await Promise.all([
    pageQuery(Order.find({ orderStatus: { $in: filter } }).sort({ updatedAt: -1, _id: 1 }), req.query),
    Order.aggregate([{ $match: { orderStatus: { $in: statuses } } }, { $group: { _id: '$orderStatus', count: { $sum: 1 } } }])
  ]);
  const byStatus = new Map(counts.map(row => [row._id, row.count]));
  const stats = Object.fromEntries(Object.entries(queue).map(([key, status]) => [key, byStatus.get(status) || 0]));
  res.json({ count: orders.length, stats, orders });
};

const run = (from, to, note, delivery) => async (req, res) => {
  const order = await transitionOrder({ id: req.params.id, actor: req.user, from, to, note, delivery });
  res.json({ message: `Order status updated to ${to}.`, order });
};

export const receiveOrder = run([STATUS.HANDED_TO_WAREHOUSE], STATUS.RECEIVED, 'Received at the warehouse.');
export const packOrder = run([STATUS.RECEIVED], STATUS.PACKED, 'Packed for dispatch.');

export const assignDeliveryAndDispatch = async (req, res) => {
  const { agentName, courierCompany, trackingNumber } = req.body;
  if (![agentName, courierCompany, trackingNumber].every(value => typeof value === 'string' && value.trim() && value.length <= 120)) {
    throw requestError(400, 'Enter the agent, courier company, and carrier tracking reference.');
  }
  const delivery = {
    agentName: agentName.trim(), courierCompany: courierCompany.trim(),
    trackingNumber: trackingNumber.trim(),
    dispatchedAt: new Date()
  };
  await run([STATUS.PACKED], STATUS.DISPATCHED, 'Dispatched from the warehouse.', delivery)(req, res);
};

export const advanceDeliveryStatus = async (req, res) => {
  const { nextStatus } = req.body;
  if (nextStatus === STATUS.OUT_FOR_DELIVERY) {
    return run([STATUS.DISPATCHED], nextStatus, 'The courier is out for delivery.')(req, res);
  }
  if (nextStatus === STATUS.DELIVERED) {
    return run([STATUS.OUT_FOR_DELIVERY], nextStatus, 'Delivered to the customer.')(req, res);
  }
  throw requestError(400, 'Select a valid delivery status.');
};
