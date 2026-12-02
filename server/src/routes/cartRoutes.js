import express from 'express';
import mongoose from 'mongoose';
import Cart from '../models/Cart.js';
import { Product } from '../models/index.js';
import { authorize, protect } from '../middleware/auth.js';
import { requestError } from '../services/orders.js';

const router = express.Router();
router.use(protect, authorize('customer', 'admin'));

function parseItems(items) {
  if (!Array.isArray(items) || items.length > 100) throw requestError(400, 'Invalid shopping bag.');
  const lines = new Map();
  for (const item of items) {
    if (typeof item?.productId !== 'string' || item.productId.length > 128 ||
        !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 999) {
      throw requestError(400, 'Invalid shopping bag item.');
    }
    lines.set(item.productId, item.quantity);
  }
  return lines;
}

async function describe(cart) {
  if (!cart) return { items: [], revision: 0 };
  const products = await Product.find({ _id: { $in: cart.items.map(item => item.productId) }, archived: { $ne: true } }).lean();
  const byId = new Map(products.map(product => [product._id, product]));
  return {
    revision: cart.revision,
    items: cart.items.flatMap(line => {
      const product = byId.get(line.productId);
      if (!product) return [];
      const { name, price, originalPrice, images, stock, sellerId, sellerName } = product;
      return [{ productId: line.productId, quantity: line.quantity, image: images[0], name, price, originalPrice, stock, sellerId, sellerName }];
    })
  };
}

router.get('/', async (req, res) => res.json(await describe(await Cart.findById(req.user._id))));

router.put('/', async (req, res) => {
  const lines = parseItems(req.body.items);
  const { revision } = req.body;
  if (!Number.isSafeInteger(revision) || revision < 0) throw requestError(400, 'Invalid shopping bag revision.');
  await Cart.updateOne({ _id: req.user._id }, { $setOnInsert: { revision: 0 } }, { upsert: true });
  const cart = await Cart.findOneAndUpdate({ _id: req.user._id, revision }, {
    $set: { items: [...lines].map(([productId, quantity]) => ({ productId, quantity })) },
    $inc: { revision: 1 }
  }, { returnDocument: 'after', runValidators: true });
  if (!cart) throw requestError(409, 'The shopping bag changed in another tab.');
  return res.json(await describe(cart));
});

router.post('/import', async (req, res) => {
  const lines = parseItems(req.body.items);
  const cart = await mongoose.connection.transaction(async session => {
    const existing = await Cart.findById(req.user._id).session(session);
    if (existing?.importedLegacy && req.body.legacy === true) return existing;
    const merged = new Map(lines);
    for (const item of existing?.items || []) merged.set(item.productId, Math.max(item.quantity, merged.get(item.productId) || 0));
    if (merged.size > 100) throw requestError(400, 'The shopping bag can contain up to 100 different products.');
    return Cart.findOneAndUpdate({ _id: req.user._id }, {
      $set: {
        items: [...merged].map(([productId, quantity]) => ({ productId, quantity })),
        importedLegacy: existing?.importedLegacy || req.body.legacy === true
      }, $inc: { revision: 1 }
    }, { upsert: true, returnDocument: 'after', session, runValidators: true });
  });
  return res.json(await describe(cart));
});

export default router;
