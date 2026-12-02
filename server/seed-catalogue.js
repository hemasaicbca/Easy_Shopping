import mongoose from 'mongoose';
import { connectDB } from './src/config/db.js';
import { User, Product } from './src/models/index.js';
import { catalogue } from './src/seed/catalogue.js';

try {
  const images = [...new Set(catalogue.flatMap(product => product.images))];
  await Promise.all(images.map(async image => {
    const response = await fetch(image, { signal: AbortSignal.timeout(12000) });
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/') ||
        bytes.length < 1000 || bytes[0] !== 255 || bytes[1] !== 216) {
      throw new Error('A catalogue image could not be verified');
    }
  }));
  await connectDB();
  await Product.init();
  const ownerFilter = process.env.CATALOGUE_SELLER_ID ? { _id: process.env.CATALOGUE_SELLER_ID } : { email: 'seller@easyshopping.com' };
  const seller = await User.findOne({ ...ownerFilter, role: 'seller', isActive: true });
  if (!seller) throw new Error('Active catalogue seller not found');
  const writes = await Promise.all(catalogue.map(async definition => {
    const document = new Product({ ...definition, sellerId: seller._id, sellerName: seller.storeName || seller.name });
    await document.validate();
    const now = new Date();
    return { updateOne: {
      filter: { sku: definition.sku },
      update: { $setOnInsert: { ...document.toObject(), createdAt: now, updatedAt: now } },
      upsert: true
    } };
  }));
  const result = await Product.collection.bulkWrite(writes);
  const verified = await Product.countDocuments({ sku: { $in: catalogue.map(product => product.sku) } });
  if (verified !== catalogue.length) throw new Error('Catalogue count mismatch');
  console.log(JSON.stringify({ verified, inserted: result.upsertedCount, imageUrlsVerified: images.length }));
} catch (error) {
  console.error(JSON.stringify({ event: 'catalogue_seed_failed', type: error.name, code: error.code || error.cause?.code }));
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
