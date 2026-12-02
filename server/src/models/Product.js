import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  _id: { type: String, default: randomUUID },
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true
  },
  sku: { type: String, default: randomUUID, unique: true },
  imageMetadata: { source: String, license: String, representative: Boolean },
  subcategory: String,
  brand: String,
  archived: { type: Boolean, default: false },
  description: {
    type: String,
    default: '',
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Product price is required'],
    min: [0, 'Price must be positive']
  },
  originalPrice: {
    type: Number,
    default: 0,
    min: [0, 'Original price must be positive']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Skincare',
      'Electronics',
      'Fashion',
      'Home & Living',
      'Wellness',
      'Tools',
      'Accessories',
      'Beauty',
      'Watches'
    ],
    default: 'Skincare'
  },
  stock: {
    type: Number,
    required: [true, 'Stock count is required'],
    min: [0, 'Stock cannot be negative'],
    default: 0
  },
  lowStockThreshold: {
    type: Number,
    default: 5,
    min: 0
  },
  images: [{
    type: String,
    default: '/products/6fa8b7ef9c0e4f45dd45c5e8331842470d3f5e6c.png'
  }],
  featured: {
    type: Boolean,
    default: false
  },
  sellerId: {
    type: String,
    required: [true, 'Seller reference is required']
  },
  sellerName: {
    type: String,
    default: 'Easy Shopping Seller'
  },
  rating: {
    type: Number,
    default: 4.8,
    min: 0,
    max: 5
  },
  numReviews: {
    type: Number,
    default: 12,
    min: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

productSchema.index({ category: 1, archived: 1, featured: -1, createdAt: -1 });
productSchema.index({ sellerId: 1, archived: 1, createdAt: -1 });
productSchema.virtual('availability').get(function () {
  return this.archived || this.stock === 0 ? 'Out of stock' : 'In stock';
});

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;

