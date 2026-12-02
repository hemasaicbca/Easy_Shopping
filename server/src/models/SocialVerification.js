import mongoose from 'mongoose';

const schema = new mongoose.Schema({
  tokenHash: { type: String, required: true, unique: true },
  browserHash: { type: String, required: true },
  provider: { type: String, required: true, enum: ['google'] },
  subject: { type: String, required: true },
  email: { type: String, required: true },
  name: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 }
}, { timestamps: true });

export default mongoose.model('SocialVerification', schema);
