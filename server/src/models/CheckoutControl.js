import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  _id: String,
  paused: { type: Boolean, default: false },
  updatedBy: String
}, { timestamps: true });

export default mongoose.model('CheckoutControl', schema);
