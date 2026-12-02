import mongoose from 'mongoose';
import photos from '../../../src/config/departmentPhotos.json' with { type: 'json' };
import { Order, Product } from '../models/index.js';

export async function updateDepartmentPhotos() {
  const replacements = Object.values(photos);
  await Promise.all(replacements.map(async ({ url }) => {
    const response = await fetch(url, { signal: AbortSignal.timeout(12000) });
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (!response.ok || !response.headers.get('content-type')?.startsWith('image/') ||
        bytes[0] !== 255 || bytes[1] !== 216) {
      throw Object.assign(new Error('Could not verify a department stock photo.'), { code: 'PHOTO_UNAVAILABLE' });
    }
  }));

  return mongoose.connection.transaction(async session => {
    let products = 0;
    let orders = 0;
    for (const { legacy, url, source, subcategory } of replacements) {
      const result = await Product.updateMany({ images: legacy }, {
        $set: {
          'images.$[photo]': url,
          subcategory,
          imageMetadata: { source, license: 'https://www.pexels.com/license/', representative: true }
        }
      }, { arrayFilters: [{ photo: legacy }], session });
      products += result.modifiedCount;
      const snapshots = await Order.updateMany({ 'items.image': legacy }, {
        $set: { 'items.$[item].image': url }
      }, { arrayFilters: [{ 'item.image': legacy }], session, timestamps: false });
      orders += snapshots.modifiedCount;
    }
    return { products, orderUpdates: orders, verifiedPhotos: replacements.length };
  });
}
