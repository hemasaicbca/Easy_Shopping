import mongoose from 'mongoose';
import { Order, Product } from '../models/index.js';
import Notification from '../models/Notification.js';
import InventoryMovement from '../models/InventoryMovement.js';
import Payment from '../models/Payment.js';
import { ORDER_STATUSES as STATUS } from '../config/constants.js';

export const requestError = (status, message) => Object.assign(new Error(message), { status });

export async function enqueueStatus(order, session) {
  await Notification.create([{
    orderId: order._id,
    status: order.orderStatus,
    payload: {
      customerName: order.customerName,
      orderNumber: order.orderNumber, createdAt: order.createdAt, totalAmount: order.totalAmount,
      items: order.items.map(({ name, quantity }) => ({ name, quantity })),
      delivery: order.deliveryDetails?.toObject()
    }
  }], { session });
}

export async function transitionOrder({ id, actor, from, to, note, delivery }) {
  return mongoose.connection.transaction(async session => {
    const order = await Order.findById(id).select('+confirmedSellers +handedOverSellers').session(session);
    if (!order) throw requestError(404, 'Order not found.');
    if (actor.role === 'customer' && order.customerId !== actor._id) {
      throw requestError(403, 'You cannot update this order.');
    }
    if (actor.role === 'seller' && !order.items.some(item => item.sellerId === actor._id)) {
      throw requestError(403, 'You cannot update this order.');
    }
    if (order.orderStatus === to) return order;
    if (!from.includes(order.orderStatus)) {
      throw requestError(409, `Cannot change order from ${order.orderStatus} to ${to}.`);
    }
    const sellerPhase = {
      [STATUS.CONFIRMED]: 'confirmedSellers',
      [STATUS.HANDED_TO_WAREHOUSE]: 'handedOverSellers'
    }[to];
    if (sellerPhase && actor.role === 'seller') {
      const completed = order[sellerPhase];
      if (!completed.includes(actor._id)) completed.push(actor._id);
      if (!order.items.every(item => completed.includes(item.sellerId))) {
        await order.save({ session });
        return order;
      }
    }
    const timestamp = new Date();
    if (to === STATUS.CANCELLED) {
      const restored = new Map();
      for (const item of order.items) restored.set(item.productId, (restored.get(item.productId) || 0) + item.quantity);
      await Product.bulkWrite([...restored].map(([productId, quantity]) => ({
        updateOne: { filter: { _id: productId }, update: { $inc: { stock: quantity } } }
      })), { session });
      await InventoryMovement.insertMany([...restored].map(([productId, delta]) => ({
        orderId: id, productId, actorId: actor._id, delta, reason: 'cancellation'
      })), { session });
      await Payment.updateOne({ orderId: id }, { $set: { status: 'Cancelled' } }, { session });
    }
    order.statusHistory.push({ previousStatus: order.orderStatus, status: to, timestamp, updatedBy: actor._id, note });
    order.orderStatus = to;
    if (delivery) order.deliveryDetails = { ...order.deliveryDetails?.toObject(), ...delivery };
    if (to === STATUS.DELIVERED) order.deliveryDetails.deliveredAt = timestamp;
    await order.save({ session });
    await enqueueStatus(order, session);
    return order;
  });
}

export function sellerOrderView(order, sellerId) {
  const value = order.toJSON();
  value.canConfirm = order.orderStatus === STATUS.PLACED && !order.confirmedSellers?.includes(sellerId);
  value.canHandover = order.orderStatus === STATUS.CONFIRMED && !order.handedOverSellers?.includes(sellerId);
  value.items = value.items.filter(item => item.sellerId === sellerId);
  value.subtotal = value.items.reduce((total, item) => total + item.price * item.quantity, 0);
  value.tax = Math.round(value.subtotal * 0.05);
  value.shippingFee = 0;
  value.statusHistory = value.statusHistory.map(({ updatedBy, ...entry }) => entry);
  value.totalAmount = value.subtotal + value.tax;
  return value;
}
