// Order Status Constants as defined in PRD and Design Specification
export const ORDER_STATUSES = {
  PLACED: 'Placed',
  CONFIRMED: 'Confirmed',
  HANDED_TO_WAREHOUSE: 'Handed to Warehouse',
  RECEIVED: 'Received',
  PACKED: 'Packed',
  DISPATCHED: 'Dispatched',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled'
};

export const ORDER_WORKFLOW = [
  ORDER_STATUSES.PLACED,
  ORDER_STATUSES.CONFIRMED,
  ORDER_STATUSES.HANDED_TO_WAREHOUSE,
  ORDER_STATUSES.RECEIVED,
  ORDER_STATUSES.PACKED,
  ORDER_STATUSES.DISPATCHED,
  ORDER_STATUSES.OUT_FOR_DELIVERY,
  ORDER_STATUSES.DELIVERED
];

export const USER_ROLES = {
  CUSTOMER: 'customer',
  SELLER: 'seller',
  WAREHOUSE: 'warehouse',
  ADMIN: 'admin'
};

export const PAYMENT_METHODS = {
  UPI: 'UPI',
  CARD: 'Card',
  COD: 'COD'
};

export const PAYMENT_STATUSES = {
  PENDING: 'Pending',
  COMPLETED: 'Completed',
  FAILED: 'Failed'
};

