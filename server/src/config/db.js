import dns from 'node:dns';
import mongoose from 'mongoose';

export async function connectDB() {
  if (!process.env.MONGODB_URI) throw Object.assign(new Error('MONGODB_URI is required'), { safe: true });
  if (process.env.MONGODB_DNS_SERVERS) dns.setServers(process.env.MONGODB_DNS_SERVERS.split(',').map(value => value.trim()));
  const uri = process.env.MONGODB_URI;
  const containsDatabase = /^mongodb(?:\+srv)?:\/\/[^/]+\/[^/?]+/.test(uri);
  const dbName = process.env.MONGODB_DB_NAME || (containsDatabase ? undefined : 'easy_shopping');
  await mongoose.connect(uri, {
    ...(dbName ? { dbName } : {}),
    serverSelectionTimeoutMS: 10000,
    bufferCommands: false
  });
  await mongoose.connection.db.command({ ping: 1 });
}
