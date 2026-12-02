import { pageQuery } from '../services/pagination.js';
import { Product } from '../models/index.js';
import { updateProductStock } from '../services/inventory.js';
import { requestError } from '../services/orders.js';

export const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getAllProducts = async (req, res) => {
  const { search, category, sort, featured, minPrice, maxPrice, page, limit } = req.query;
  const filter = { archived: { $ne: true } };
  if (typeof category === 'string' && category !== 'All') filter.category = new RegExp(`^${escapeRegex(category.slice(0, 60))}$`, 'i');
  if (typeof search === 'string' && search.trim()) {
    const term = new RegExp(escapeRegex(search.trim().slice(0, 120)), 'i');
    filter.$or = ['name', 'description', 'category', 'subcategory', 'brand', 'sku'].map(field => ({ [field]: term }));
  }
  if (featured === 'true') filter.featured = true;
  for (const [value, operator] of [[minPrice, '$gte'], [maxPrice, '$lte']]) {
    if (value === undefined) continue;
    if (typeof value !== 'string' || !value.trim() || !Number.isFinite(Number(value)) || Number(value) < 0) {
      throw requestError(400, 'Enter a valid price filter.');
    }
    filter.price = { ...filter.price, [operator]: Number(value) };
  }
  const sortBy = {
    'price-asc': { price: 1 }, 'price-desc': { price: -1 }, rating: { rating: -1 }
  };
  const pageNumber = Math.min(10000, Math.max(1, parseInt(page, 10) || 1));
  const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 48));
  const [products, total] = await Promise.all([
    Product.find(filter).sort({ ...(Object.hasOwn(sortBy, sort) ? sortBy[sort] : { featured: -1, createdAt: -1 }), _id: 1 })
      .skip((pageNumber - 1) * pageSize).limit(pageSize),
    Product.countDocuments(filter)
  ]);
  res.json({ count: products.length, total, page: pageNumber, limit: pageSize, products });
};

export const getProductById = async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, archived: { $ne: true } });
  if (!product) throw requestError(404, 'Product not found.');
  res.json({ product });
};

export const getSellerProducts = async (req, res) => {
  const products = await pageQuery(Product.find({ sellerId: req.user._id, archived: { $ne: true } }).sort({ createdAt: -1, _id: 1 }), req.query);
  res.json({ count: products.length, products });
};

function productFields(body) {
  const fields = {};
  for (const field of ['name', 'description', 'category', 'subcategory', 'brand']) {
    const value = body[field];
    if (value === undefined) continue;
    if (typeof value !== 'string' || value.length > (field === 'description' ? 3000 : 150)) {
      throw requestError(400, `Invalid ${field}.`);
    }
    fields[field] = value.trim();
  }
  for (const field of ['price', 'originalPrice', 'stock', 'lowStockThreshold']) {
    const value = body[field];
    if (value === undefined) continue;
    if (field === 'originalPrice' && value === '') { fields[field] = 0; continue; }
    if (!['number', 'string'].includes(typeof value) || value === '' || !Number.isFinite(Number(value)) || Number(value) < 0 ||
        (['stock', 'lowStockThreshold'].includes(field) && !Number.isSafeInteger(Number(value)))) {
      throw requestError(400, `Invalid ${field}.`);
    }
    fields[field] = Number(value);
  }
  if (body.images !== undefined) {
    if (!Array.isArray(body.images) || body.images.length > 8 || body.images.some(url =>
      typeof url !== 'string' || url.length > 2048 ||
      !(/^\/products\/[\w.-]+$/.test(url) || /^https:\/\/[a-z0-9.-]+(?:[/:?#]|$)/i.test(url)))) {
      throw requestError(400, 'Use HTTPS image URLs or existing product images.');
    }
    fields.images = body.images;
  }
  return fields;
}

export const createProduct = async (req, res) => {
  const fields = productFields(req.body);
  if (!fields.name || !fields.category || fields.price === undefined || fields.stock === undefined) {
    throw requestError(400, 'Name, price, stock, and category are required.');
  }
  const product = await Product.create({
    ...fields, sellerId: req.user._id, sellerName: req.user.storeName || req.user.name, rating: 0, numReviews: 0
  });
  res.status(201).json({ message: 'Product created successfully.', product });
};

function ownedProduct(req) {
  const filter = { _id: req.params.id, archived: { $ne: true } };
  if (req.user.role === 'seller') filter.sellerId = req.user._id;
  return filter;
}

export const updateProduct = async (req, res) => {
  const fields = productFields(req.body);
  const filter = ownedProduct(req);
  const { expectedStock } = req.body;
  if (expectedStock !== undefined && (!Number.isSafeInteger(expectedStock) || expectedStock < 0)) {
    throw requestError(400, 'Invalid previous stock.');
  }
  const product = await updateProductStock(filter, fields, req.user, expectedStock);
  res.json({ message: 'Product updated successfully.', product });
};

export const deleteProduct = async (req, res) => {
  const result = await Product.updateOne(ownedProduct(req), { $set: { archived: true } });
  if (!result.matchedCount) throw requestError(404, 'Product not found.');
  res.json({ message: 'Product removed from the catalogue.' });
};

export async function getWarehouseInventory(req, res) {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const filter = { archived: { $ne: true } };
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const term = new RegExp(escapeRegex(req.query.search.trim().slice(0, 120)), 'i');
    filter.$or = [{ name: term }, { sku: term }];
  }
  const [products, total] = await Promise.all([
    Product.find(filter).select('name sku category stock lowStockThreshold').sort({ name: 1, _id: 1 }).skip((page - 1) * 20).limit(20),
    Product.countDocuments(filter)
  ]);
  res.json({ products, total, page, limit: 20 });
}

export async function updateWarehouseInventory(req, res) {
  const { stock, expectedStock } = req.body;
  if (![stock, expectedStock].every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw requestError(400, 'Enter a non-negative stock quantity.');
  }
  const product = await updateProductStock({ _id: req.params.id, archived: { $ne: true } }, { stock }, req.user, expectedStock, 'warehouse-adjustment');
  res.json({ id: product._id, stock: product.stock });
}
