import mongoose from 'mongoose';
import { Product } from '../models/index.js';
import InventoryMovement from '../models/InventoryMovement.js';
import { requestError } from './orders.js';

export async function updateProductStock(filter, fields, actor, expectedStock, reason = 'seller-adjustment') {
  return mongoose.connection.transaction(async session => {
    const product = await Product.findOne(filter).session(session);
    if (!product) throw requestError(404, 'Product not found.');
    if (expectedStock !== undefined && product.stock !== expectedStock) {
      throw requestError(409, 'Stock changed. Refresh and retry.');
    }
    const delta = fields.stock === undefined ? 0 : fields.stock - product.stock;
    if (fields.images && fields.images[0] !== product.images[0]) product.imageMetadata = undefined;
    product.set(fields);
    await product.save({ session });
    if (delta) {
      await InventoryMovement.create([{
        productId: product._id, actorId: actor._id, delta,
        reason
      }], { session });
    }
    return product;
  });
}
