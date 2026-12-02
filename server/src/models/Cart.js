import mongoose from 'mongoose';

const line = new mongoose.Schema({
  productId: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1, max: 999 }
}, { _id: false });

const schema = new mongoose.Schema({
  _id: String,
  items: [line],
  importedLegacy: { type: Boolean, default: false },
  revision: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.model('Cart', schema);
