import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema({
  street: { type: String, default: '' },
  city: { type: String, default: '' },
  state: { type: String, default: '' },
  postalCode: { type: String, default: '' },
  country: { type: String, default: 'India' }
}, { _id: false });

const userSchema = new mongoose.Schema({
  _id: { type: String, default: randomUUID },
  name: {
    type: String,
    required: [true, 'User name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email address is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
  },
  password: {
    type: String,
    select: false,
    minlength: [6, 'Password must be at least 6 characters']
  },
  role: {
    type: String,
    enum: ['customer', 'seller', 'warehouse', 'admin'],
    default: 'customer'
  },
  phone: {
    type: String,
    default: ''
  },
  storeName: {
    type: String,
    default: ''
  },
  hubName: {
    type: String,
    default: ''
  },
  address: {
    type: addressSchema,
    default: () => ({})
  },
  authVersion: { type: Number, default: 0, select: false },
  resetTokenHash: { type: String, select: false, index: true, sparse: true },
  resetTokenExpiresAt: { type: Date, select: false },
  googleSubject: { type: String, unique: true, sparse: true },
  facebookSubject: { type: String, unique: true, sparse: true },
  status: { type: String, enum: ['Active', 'Suspended'], default: 'Active' },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true, transform: (_doc, value) => { delete value.password; delete value.authVersion; delete value.resetTokenHash; delete value.resetTokenExpiresAt; delete value.googleSubject; delete value.facebookSubject; delete value.__v; return value; } }
});

const User = mongoose.models.User || mongoose.model('User', userSchema);
export default User;

