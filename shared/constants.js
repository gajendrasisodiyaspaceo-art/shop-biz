const ROLES = {
  BUYER: 'buyer',
  VENDOR: 'vendor',
  ADMIN: 'admin',
};

const USER_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SUSPENDED: 'suspended',
};

const VERIFICATION_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  REJECTED: 'rejected',
};

const PRODUCT_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  INACTIVE: 'inactive',
};

const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  RECEIPT_CONFIRMED: 'receipt_confirmed',
  CANCELLED: 'cancelled',
};

const QUOTE_STATUS = {
  REQUESTED: 'requested',
  RESPONDED: 'responded',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  EXPIRED: 'expired',
};

const INVOICE_STATUS = {
  DRAFT: 'draft',
  SENT: 'sent',
  PAID: 'paid',
  OVERDUE: 'overdue',
};

const COMMISSION_STATUS = {
  PENDING: 'pending',
  COLLECTED: 'collected',
};

const PAYMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
};

const PAYMENT_METHOD = {
  STRIPE_CARD: 'stripe_card',
  STRIPE_BANK_TRANSFER: 'stripe_bank_transfer',
  TAMARA_INSTALLMENTS: 'tamara_installments',
};

const REFUND_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  PROCESSED: 'processed',
  REJECTED: 'rejected',
};

const DISPUTE_STATUS = {
  OPEN: 'open',
  UNDER_REVIEW: 'under_review',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
};

const PAYMENT_TERMS = {
  NET_15: 'net_15',
  NET_30: 'net_30',
  NET_60: 'net_60',
  NET_90: 'net_90',
  IMMEDIATE: 'immediate',
};

const CONTENT_TYPE = {
  PAGE: 'page',
  POLICY: 'policy',
  FAQ: 'faq',
};

const AUDIT_ACTIONS = {
  LOGIN: 'login',
  LOGOUT: 'logout',
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  STATUS_CHANGE: 'status_change',
  VERIFICATION: 'verification',
  PAYMENT: 'payment',
  EXPORT: 'export',
};

module.exports = {
  ROLES,
  USER_STATUS,
  VERIFICATION_STATUS,
  PRODUCT_STATUS,
  ORDER_STATUS,
  QUOTE_STATUS,
  INVOICE_STATUS,
  COMMISSION_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  REFUND_STATUS,
  DISPUTE_STATUS,
  PAYMENT_TERMS,
  CONTENT_TYPE,
  AUDIT_ACTIONS,
};
