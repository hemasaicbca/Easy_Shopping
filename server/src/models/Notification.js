import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  orderId: { type: String, required: true },
  status: { type: String, required: true },
  payload: { type: mongoose.Schema.Types.Mixed, required: true },
  state: { type: String, enum: ['pending', 'sending', 'accepted', 'failed', 'uncertain'], default: 'pending' },
  attempts: { type: Number, default: 0 },
  nextAttempt: { type: Date, default: Date.now },
  attemptedAt: Date,
  acceptedAt: Date,
  failureCode: String,
  providerMessageId: String
}, { timestamps: true });

notificationSchema.index({ orderId: 1, status: 1 }, { unique: true });
notificationSchema.index({ state: 1, nextAttempt: 1 });

export default mongoose.model('Notification', notificationSchema);
