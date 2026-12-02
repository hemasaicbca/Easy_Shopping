import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  image: {
    type: String,
    default: '/products/6fa8b7ef9c0e4f45dd45c5e8331842470d3f5e6c.png'
  },
  sellerId: {
    type: String,
    required: true
  },
  sellerName: {
    type: String,
    default: ''
  }
}, { _id: false });

const statusHistorySchema = new mongoose.Schema({
  status: {
    type: String,
    required: true
  },
  previousStatus: String,
  updatedBy: String,
  timestamp: {
    type: Date,
    default: Date.now
  },
  note: {
    type: String,
    default: ''
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  _id: { type: String, default: randomUUID },
  confirmedSellers: { type: [String], select: false },
  handedOverSellers: { type: [String], select: false },
  checkoutFingerprint: { type: String, select: false },
  checkoutKey: { type: String, select: false },
  orderNumber: {
    type: String,
    required: true,
    unique: true
  },
  customerId: {
    type: String,
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  customerEmail: {
    type: String,
    required: true
  },
  items: [orderItemSchema],
  shippingAddress: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    postalCode: { type: String, default: '' },
    country: { type: String, default: 'India' },
    phone: { type: String, default: '' }
  },
  paymentMethod: {
    type: String,
    enum: ['UPI', 'Card', 'COD'],
    default: 'UPI'
  },
  paymentStatus: {
    type: String,
    enum: ['Pending', 'Completed', 'Failed'],
    default: 'Completed'
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  tax: {
    type: Number,
    default: 0,
    min: 0
  },
  shippingFee: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  orderStatus: {
    type: String,
    enum: [
      'Placed',
      'Confirmed',
      'Handed to Warehouse',
      'Received',
      'Packed',
      'Dispatched',
      'Out for Delivery',
      'Delivered',
      'Cancelled'
    ],
    default: 'Placed'
  },
  deliveryDetails: {
    agentName: { type: String, default: '' },
    courierCompany: { type: String, default: '' },
    trackingNumber: { type: String, default: '' },
    dispatchedAt: { type: Date, default: null },
    estimatedDelivery: { type: Date, default: null },
    deliveredAt: { type: Date, default: null }
  },
  statusHistory: [statusHistorySchema],
  returnRequested: {
    type: Boolean,
    default: false
  },
  returnDetails: {
    reason: { type: String, default: '' },
    comments: { type: String, default: '' },
    requestedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending'
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (_doc, value) => {
    delete value.checkoutKey;
    delete value.checkoutFingerprint;
    delete value.confirmedSellers;
    delete value.handedOverSellers;
    delete value.__v;
    return value;
  } }
});

orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ 'items.sellerId': 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, updatedAt: -1 });
orderSchema.index({ customerId: 1, checkoutKey: 1 }, {
  unique: true, partialFilterExpression: { checkoutKey: { $type: 'string' } }
});

const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);
export default Order;

