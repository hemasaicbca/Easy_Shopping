import express from 'express';
import {
  createOrder,
  cancelOrder,
  getCustomerOrders,
  getOrderById,
  getSellerOrders,
  sellerConfirmOrder,
  sellerHandoverOrder,
  createReturnRequest,
  getReturns,
  updateReturnStatus
} from '../controllers/orderController.js';
import { protect, authorize } from '../middleware/auth.js';

import { getSellerAnalytics } from '../controllers/analyticsController.js';

const router = express.Router();

// Customer order routes
router.post('/checkout', protect, authorize('customer', 'admin'), createOrder);
router.get('/my-orders', protect, authorize('customer', 'admin'), getCustomerOrders);

// Returns
router.post('/returns', protect, authorize('customer', 'admin'), createReturnRequest);
router.get('/returns', protect, getReturns);
router.patch('/returns/:id', protect, authorize('seller', 'admin'), updateReturnStatus);

// Seller order routes
router.get('/seller/analytics', protect, authorize('seller', 'admin'), getSellerAnalytics);
router.get('/seller/orders', protect, authorize('seller', 'admin'), getSellerOrders);
router.patch('/:id/confirm', protect, authorize('seller', 'admin'), sellerConfirmOrder);
router.patch('/:id/handover', protect, authorize('seller', 'admin'), sellerHandoverOrder);

// Common order details route
router.patch('/:id/cancel', protect, authorize('customer', 'admin'), cancelOrder);
router.get('/:id', protect, getOrderById);

export default router;

