import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  method: { type: String, required: true },
  status: { type: String, required: true },
  amount: { type: Number, required: true, min: 0 },
  mode: { type: String, default: 'simulated', immutable: true }
}, { timestamps: true });

export default mongoose.model('Payment', paymentSchema);
