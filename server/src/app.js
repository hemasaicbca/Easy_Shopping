import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

import cartRoutes from './routes/cartRoutes.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import warehouseRoutes from './routes/warehouseRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

export const frontendOrigin = () => new URL(process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:3000').origin;
app.disable('x-powered-by');
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' }, referrerPolicy: { policy: 'no-referrer' } }));
app.use(cors({ origin: (origin, done) => done(null, origin === frontendOrigin()), credentials: true }));
app.use(cookieParser(process.env.JWT_SECRET));
app.use('/api/auth', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use(express.json({ limit: '64kb' }));
app.use('/api', (req, res, next) => {
  req.body ??= {};
  if (Array.isArray(req.body)) return res.status(400).json({ message: 'Send a JSON object.' });
  return next();
});
app.use((req, res, next) => {
  const origin = req.get('Origin');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      (origin ? origin !== frontendOrigin() : req.get('Sec-Fetch-Site') === 'cross-site')) {
    return res.status(403).json({ message: 'Request origin is not allowed.' });
  }
  return next();
});

// Serve public static assets (images, SVGs)
const publicPath = path.join(__dirname, '..', '..', 'public');
app.use('/products', express.static(path.join(publicPath, 'products')));
app.use('/assets', express.static(path.join(publicPath, 'assets')));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'Easy Shopping API',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health/db', async (_req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) throw new Error();
    await mongoose.connection.db.command({ ping: 1 }, { timeoutMS: 2500 });
    res.json({ status: 'ready' });
  } catch {
    res.status(503).json({ status: 'unavailable' });
  }
});

// REST Endpoints
app.use('/api/cart', cartRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/warehouse', warehouseRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for unmatched /api routes
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'API endpoint not found.' });
  }
  next();
});

app.use((error, req, res, _next) => {
  if (error.code === 11000) return res.status(409).json({ message: 'This record already exists.' });
  if (['ValidationError', 'CastError'].includes(error.name) || error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Check the submitted fields.' });
  }
  if (res.headersSent) {
    res.destroy();
    return;
  }
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) console.error(JSON.stringify({ event: 'request_failed', method: req.method, type: error.name, code: error.code }));
  return res.status(status).json({ message: status === 500 ? 'The request could not be completed.' : error.message });
});

export default app;
