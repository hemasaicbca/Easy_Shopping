import express from 'express';
import {
  getAllProducts,
  getProductById,
  getSellerProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from '../controllers/productController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAllProducts);
router.get('/:id', getProductById);

// Seller protected routes
router.get('/seller/my-products', protect, authorize('seller', 'admin'), getSellerProducts);
router.post('/', protect, authorize('seller', 'admin'), createProduct);
router.patch('/:id', protect, authorize('seller', 'admin'), updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), deleteProduct);

export default router;

