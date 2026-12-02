import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  productId: { type: String, required: true },
  orderId: String,
  actorId: { type: String, required: true },
  delta: { type: Number, required: true },
  reason: { type: String, enum: ['checkout', 'cancellation', 'seller-adjustment', 'warehouse-adjustment'], required: true }
}, { timestamps: true, collection: 'inventory' });

schema.index({ productId: 1, createdAt: -1 });
schema.index({ orderId: 1, productId: 1, reason: 1 }, {
  unique: true, partialFilterExpression: { orderId: { $type: 'string' } }
});

export default mongoose.model('InventoryMovement', schema);
