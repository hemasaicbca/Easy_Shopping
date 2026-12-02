import mongoose from 'mongoose';
import { startNotificationWorker } from './src/services/email.js';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';

try {
  if ((process.env.JWT_SECRET || '').length < 32) throw Object.assign(new Error('JWT_SECRET must have at least 32 characters'), { safe: true });
  await connectDB();
  console.log(JSON.stringify({
    event: 'mongodb_connected',
    message: 'MongoDB connected',
    database: mongoose.connection.name
  }));
  const topology = await mongoose.connection.db.command({ hello: 1 });
  if (!topology.setName && topology.msg !== 'isdbgrid') {
    throw Object.assign(new Error('Checkout requires a MongoDB replica set or sharded cluster'), { safe: true });
  }
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
  startNotificationWorker();
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(JSON.stringify({ event: 'api_listening', port })));
} catch (error) {
  console.error(JSON.stringify({
    event: 'startup_failed',
    message: ['MongoServerSelectionError', 'MongooseServerSelectionError'].includes(error.name) || error.syscall === 'querySrv'
      ? 'MongoDB could not be reached. Check the URI, DNS resolution, and network access.'
      : (error.safe ? error.message : 'Check MongoDB topology, database indexes, and JWT configuration.'),
    type: error.name,
    code: error.code
  }));
  await mongoose.disconnect();
  process.exitCode = 1;
}
