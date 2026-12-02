import { Order, Product, User } from '../models/index.js';

const delivered = 'Delivered';
const cancelled = 'Cancelled';
const active = { archived: { $ne: true } };

export async function getAnalytics(sellerId) {
  const scope = sellerId ? { 'items.sellerId': sellerId } : {};
  const ownedItems = { $filter: { input: '$items', as: 'item', cond: { $eq: ['$$item.sellerId', sellerId] } } };
  const productScope = sellerId ? { ...active, sellerId } : active;
  const revenue = sellerId
    ? { $sum: { $map: { input: '$items', as: 'item', in: { $multiply: ['$$item.price', '$$item.quantity'] } } } }
    : '$totalAmount';
  const [orders, inventory, userRoles] = await Promise.all([
    Order.aggregate([
      { $match: scope },
      ...(sellerId ? [{ $set: { items: ownedItems } }] : []),
      { $facet: {
        statusDistribution: [{ $group: { _id: '$orderStatus', value: { $sum: 1 } } }],
        monthlyRevenue: [
          { $match: { orderStatus: delivered } },
          { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt', timezone: 'Asia/Kolkata' } }, revenue: { $sum: revenue } } },
          { $sort: { _id: 1 } }
        ],
        dailyRevenue: [
          { $match: { orderStatus: delivered, createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } } },
          { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Asia/Kolkata' } }, revenue: { $sum: revenue } } },
          { $sort: { _id: 1 } }
        ],
        customers: [{ $group: { _id: '$customerId' } }, { $count: 'count' }],
        itemSales: [
          { $match: { orderStatus: delivered } },
          { $unwind: '$items' },
          { $group: {
            _id: '$items.productId', name: { $last: '$items.name' },
            units: { $sum: '$items.quantity' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
          } },
          { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'product' } },
          { $project: { name: 1, units: 1, revenue: 1, category: { $ifNull: [{ $first: '$product.category' }, 'Uncategorized'] } } },
          { $sort: { units: -1, _id: 1 } }
        ]
      } }
    ]),
    Product.aggregate([{ $match: productScope }, { $group: {
      _id: '$category', total: { $sum: 1 }, available: { $sum: { $cond: [{ $gt: ['$stock', 0] }, 1, 0] } },
      stock: { $sum: '$stock' }, lowStock: { $sum: { $cond: [{ $lte: ['$stock', '$lowStockThreshold'] }, 1, 0] } }
    } }]),
    sellerId ? [] : User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }])
  ]);
  const data = orders[0] || { statusDistribution: [], monthlyRevenue: [], dailyRevenue: [], customers: [], itemSales: [] };
  const counts = Object.fromEntries(data.statusDistribution.map(row => [row._id, row.value]));
  const ordersCount = data.statusDistribution.reduce((sum, row) => sum + row.value, 0);
  const roles = Object.fromEntries(userRoles.map(row => [row._id, row.count]));
  const gmv = data.monthlyRevenue.reduce((sum, month) => sum + month.revenue, 0);
  const categories = new Map();
  for (const item of data.itemSales) categories.set(item.category, (categories.get(item.category) || 0) + item.revenue);
  return {
    metrics: {
      gmv, ordersCount, deliveredOrders: counts[delivered] || 0, cancelledOrders: counts[cancelled] || 0,
      pendingOrders: ordersCount - (counts[delivered] || 0) - (counts[cancelled] || 0),
      productsCount: inventory.reduce((sum, row) => sum + row.total, 0),
      customersCount: sellerId ? data.customers[0]?.count || 0 : roles.customer || 0,
      merchantsCount: roles.seller || 0, warehouseStaffCount: roles.warehouse || 0,
      availableProducts: inventory.reduce((sum, row) => sum + row.available, 0),
      lowStockProducts: inventory.reduce((sum, row) => sum + row.lowStock, 0)
    },
    categoryDistribution: [...categories].map(([name, value]) => ({ name, value })),
    statusDistribution: data.statusDistribution.map(({ _id, value }) => ({ name: _id, value })),
    monthlyRevenue: data.monthlyRevenue.map(({ _id, revenue }) => ({ month: _id, revenue })),
    dailyRevenue: data.dailyRevenue.map(({ _id, revenue }) => ({ day: _id, revenue })),
    bestSellers: data.itemSales.slice(0, 10),
    inventory
  };
}

export const getSellerAnalytics = async (req, res) => res.json(await getAnalytics(req.user._id));
