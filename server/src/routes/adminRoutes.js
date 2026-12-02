import express from 'express';
import {
  getDashboardTelemetry,
  setCheckoutControl,
  exportPaymentAudit,
  getAllUsers,
  getAllOrders,
  toggleUserStatus
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/payment-audit', exportPaymentAudit);
router.patch('/checkout-control', setCheckoutControl);
router.get('/telemetry', getDashboardTelemetry);
router.get('/users', getAllUsers);
router.get('/orders', getAllOrders);
router.patch('/users/:id/toggle-status', toggleUserStatus);

export default router;

