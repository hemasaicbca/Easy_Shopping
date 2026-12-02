import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

const returnSchema = new mongoose.Schema({
  _id: { type: String, default: randomUUID },
  sellerId: String,
  orderId: {
    type: String,
    required: true
  },
  orderNumber: {
    type: String,
    default: ''
  },
  productId: {
    type: String,
    default: ''
  },
  customerId: {
    type: String,
    required: true
  },
  customerName: {
    type: String,
    default: ''
  },
  customerEmail: {
    type: String,
    default: ''
  },
  reason: {
    type: String,
    required: true
  },
  comments: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true }
});

returnSchema.index({ orderId: 1, productId: 1 }, {
  unique: true, partialFilterExpression: { sellerId: { $type: 'string' } }
});
returnSchema.index({ sellerId: 1, createdAt: -1 });
returnSchema.index({ customerId: 1, createdAt: -1 });

const Return = mongoose.models.Return || mongoose.model('Return', returnSchema);
export default Return;

