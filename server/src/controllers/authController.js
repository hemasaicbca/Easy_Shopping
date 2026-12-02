import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { setSession } from '../middleware/auth.js';
import { createMailTransport, smtpConfigured } from '../services/email.js';
import { requestError } from '../services/orders.js';

const demoAccounts = [
  { role: 'admin', label: 'Platform Admin', email: 'admin@easyshopping.com', password: 'Admin@123' },
  { role: 'seller', label: 'Merchant Seller', email: 'seller@easyshopping.com', password: 'Seller@123' },
  { role: 'warehouse', label: 'Warehouse Staff', email: 'warehouse@easyshopping.com', password: 'Warehouse@123' },
  { role: 'customer', label: 'Shopper / Customer', email: 'customer@easyshopping.com', password: 'Customer@123' }
];

const demosEnabled = req => process.env.NODE_ENV !== 'production' &&
  process.env.ENABLE_DEMO_ACCOUNTS === 'true' &&
  ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.ip);
const emailPattern = /^\S+@\S+\.\S+$/;
const permittedAddress = ['street', 'city', 'state', 'postalCode', 'country'];

function profile(user) {
  const { _id, name, email, role, phone, address, storeName, hubName } = user;
  return { id: _id, name, email, role, phone, address, storeName, hubName };
}

function requireText(value, max, label) {
  if (typeof value !== 'string' || value.length > max) throw requestError(400, `Check the ${label}.`);
  return value.trim();
}

function readAddress(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw requestError(400, 'Check the delivery address.');
  return Object.fromEntries(permittedAddress.map(field => [field, requireText(value[field] ?? '', 180, 'delivery address')]));
}

function sendSession(req, res, user, status) {
  const token = setSession(res, user);
  res.set('Cache-Control', 'no-store').status(status).json({
    ...(req.get('Origin') ? {} : { token }), user: profile(user)
  });
}

export async function login(req, res) {
  const { email: rawEmail, password } = req.body;
  const email = requireText(rawEmail, 254, 'email').toLowerCase();
  if (!emailPattern.test(email) || typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
    throw requestError(400, 'A valid email and password are required.');
  }
  const user = await User.findOne({ email }).select('+password +authVersion');
  const demoPassword = demoAccounts.find(account => account.email === email)?.password;
  if (!user?.password || !user.isActive || (!demosEnabled(req) && password === demoPassword) ||
      !await bcrypt.compare(password, user.password)) {
    throw requestError(401, 'Invalid email or password.');
  }
  sendSession(req, res, user, 200);
}

export async function register(req, res) {
  const { password, role = 'customer' } = req.body;
  const name = requireText(req.body.name, 120, 'name');
  const email = requireText(req.body.email, 254, 'email').toLowerCase();
  if (!name || !emailPattern.test(email) || typeof password !== 'string' ||
      password.length < 8 || Buffer.byteLength(password) > 72) {
    throw requestError(400, 'Enter a name, valid email, and password of at least 8 characters and at most 72 bytes.');
  }
  if (!['customer', 'seller'].includes(role)) throw requestError(400, 'Select a customer or seller account.');
  if (demoAccounts.some(account => account.email === email && account.password === password)) {
    throw requestError(400, 'Choose a different password.');
  }
  const phone = requireText(req.body.phone ?? '', 40, 'phone number');
  const storeName = role === 'seller' ? requireText(req.body.storeName ?? '', 120, 'store name') || `${name}'s Store` : '';
  const address = req.body.address === undefined ? undefined : readAddress(req.body.address);
  const user = await User.create({ name, email, role, phone, address, storeName, password: await bcrypt.hash(password, 12) });
  sendSession(req, res, user, 201);
}

const resetHash = token => createHash('sha256').update(token).digest('hex');
const validPassword = password => typeof password === 'string' && password.length >= 8 && Buffer.byteLength(password) <= 72;

export async function requestPasswordReset(req, res) {
  if (!smtpConfigured()) throw requestError(503, 'Password reset email is temporarily unavailable.');
  const email = requireText(req.body.email, 254, 'email').toLowerCase();
  if (!emailPattern.test(email)) throw requestError(400, 'Enter a valid email.');
  const token = randomBytes(32).toString('base64url');
  const hash = resetHash(token);
  const user = await User.findOneAndUpdate({ email, isActive: true, password: { $type: 'string' } }, {
    $set: { resetTokenHash: hash, resetTokenExpiresAt: new Date(Date.now() + 15 * 60000) }
  });
  res.status(202).json({ message: 'If the account can use password reset, you will receive an email.' });
  if (!user) return;
  const resetUrl = new URL('/login', process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:3000');
  resetUrl.hash = `reset=${token}`;
  try {
    await createMailTransport().sendMail({
      from: process.env.EMAIL_FROM, to: email, subject: 'Reset your Easy Shopping password',
      text: `Reset your Easy Shopping password: ${resetUrl.href}

This link expires in 15 minutes.`
    });
  } catch (error) {
    console.warn(JSON.stringify({ event: 'password_reset_email_failed', type: error.name, code: error.code }));
  }
}

export async function resetPassword(req, res) {
  const { token, password } = req.body;
  if (typeof token !== 'string' || !/^[\w-]{43}$/.test(token) || !validPassword(password)) {
    throw requestError(400, 'Enter a valid reset link and a password of at least 8 characters.');
  }
  const filter = { resetTokenHash: resetHash(token), resetTokenExpiresAt: { $gt: new Date() }, isActive: true };
  const user = await User.findOne(filter);
  if (!user) throw requestError(400, 'The password reset link is invalid or expired.');
  if (demoAccounts.some(account => account.email === user.email && account.password === password)) {
    throw requestError(400, 'Choose a different password.');
  }
  const updated = await User.updateOne(filter, {
    $set: { password: await bcrypt.hash(password, 12) }, $inc: { authVersion: 1 },
    $unset: { resetTokenHash: 1, resetTokenExpiresAt: 1 }
  });
  if (!updated.modifiedCount) throw requestError(400, 'The password reset link is invalid or expired.');
  return res.json({ message: 'Password reset. Sign in with your new password.' });
}

export function getMe(req, res) {
  res.set('Cache-Control', 'no-store').json({ user: profile(req.user) });
}

export async function updateProfile(req, res) {
  const { phone, address } = req.body;
  req.user.phone = requireText(phone, 40, 'phone number');
  req.user.address = readAddress(address);
  await req.user.save();
  getMe(req, res);
}

export async function getDemoAccounts(req, res) {
  if (!demosEnabled(req)) throw requestError(404, 'Demo accounts are unavailable.');
  res.set('Cache-Control', 'no-store').json({ accounts: demoAccounts });
}
