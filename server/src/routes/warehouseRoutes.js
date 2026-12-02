import express from 'express';
import {
  getWarehouseOrders,
  receiveOrder,
  packOrder,
  assignDeliveryAndDispatch,
  advanceDeliveryStatus
} from '../controllers/warehouseController.js';
import { protect, authorize } from '../middleware/auth.js';

import { getWarehouseInventory, updateWarehouseInventory } from '../controllers/productController.js';

const router = express.Router();

// Warehouse staff & admin routes
router.use(protect);
router.use(authorize('warehouse', 'admin'));

router.get('/inventory', getWarehouseInventory);
router.patch('/inventory/:id', updateWarehouseInventory);
router.get('/orders', getWarehouseOrders);
router.patch('/orders/:id/receive', receiveOrder);
router.patch('/orders/:id/pack', packOrder);
router.patch('/orders/:id/dispatch', assignDeliveryAndDispatch);
router.patch('/orders/:id/advance-delivery', advanceDeliveryStatus);

export default router;

