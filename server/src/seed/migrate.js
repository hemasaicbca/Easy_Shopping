import { readFile } from 'node:fs/promises';
import Payment from '../models/Payment.js';
import { User, Product, Order, Return } from '../models/index.js';

export async function migrateLegacyData() {
  const sources = [[User, 'users'], [Product, 'products'], [Order, 'orders'], [Return, 'returns']];
  const datasets = await Promise.all(sources.map(async ([model, name]) => {
    const records = JSON.parse(await readFile(new URL(`../../data/${name}.json`, import.meta.url), 'utf8'));
    const ids = new Set(records.map(record => record._id ?? record.id));
    if (ids.has(undefined) || ids.size !== records.length) throw new Error(`Invalid legacy IDs in ${name}`);
    return { model, name, records, ids };
  }));
  const [users, products, orders, returns] = datasets;
  const ordersById = new Map(orders.records.map(order => [order._id ?? order.id, order]));
  const sellers = new Set(users.records.filter(user => user.role === 'seller').map(user => user._id ?? user.id));
  for (const product of products.records) {
    if (!sellers.has(product.sellerId)) throw new Error('Invalid legacy product seller');
  }
  for (const order of orders.records) {
    if (!users.ids.has(order.customerId) || order.items.some(item => !products.ids.has(item.productId) || !sellers.has(item.sellerId))) {
      throw new Error('Invalid legacy order reference');
    }
  }
  for (const entry of returns.records) {
    const order = ordersById.get(entry.orderId);
    const item = order?.items.find(item => item.productId === entry.productId);
    if (!item || order.customerId !== entry.customerId) throw new Error('Invalid legacy return reference');
    entry.sellerId = item.sellerId;
  }
  for (const dataset of datasets) {
    dataset.documents = await Promise.all(dataset.records.map(async record => {
      const { id, ...fields } = record;
      const doc = new dataset.model({ ...fields, _id: fields._id ?? id });
      if (dataset === products && !fields.sku) doc.sku = `LEGACY-${doc._id}`;
      if (dataset === users && fields.status === 'Suspended') doc.isActive = false;
      if (dataset === orders) {
        doc.statusHistory.forEach((event, index) => {
          if (index > 0) event.previousStatus = doc.statusHistory[index - 1].status;
        });
      }
      await doc.validate();
      return doc.toObject();
    }));
  }
  const result = [];
  for (const { model, name, documents, ids } of datasets) {
    const filter = { _id: { $in: [...ids] } };
    const before = await model.countDocuments(filter);
    if (documents.length) {
      await model.collection.bulkWrite(documents.map(document => ({
        updateOne: { filter: { _id: document._id }, update: { $setOnInsert: document }, upsert: true }
      })));
    }
    const after = await model.countDocuments(filter);
    if (after !== documents.length) throw new Error(`Migration count mismatch for ${name}`);
    result.push({ collection: name, source: documents.length, before, after });
  }
  const paymentFilter = { orderId: { $in: [...orders.ids] } };
  const before = await Payment.countDocuments(paymentFilter);
  if (orders.documents.length) {
    await Payment.collection.bulkWrite(orders.documents.map(order => ({
      updateOne: { filter: { orderId: order._id }, update: { $setOnInsert: {
        orderId: order._id, method: order.paymentMethod,
        status: order.orderStatus === 'Cancelled' ? 'Cancelled' : order.paymentStatus,
        amount: order.totalAmount, mode: 'simulated', createdAt: order.createdAt, updatedAt: order.updatedAt
      } }, upsert: true }
    })));
  }
  const after = await Payment.countDocuments(paymentFilter);
  if (after !== orders.documents.length) throw new Error('Migration count mismatch for payments');
  result.push({ collection: 'payments', source: orders.documents.length, before, after });
  return result;
}
