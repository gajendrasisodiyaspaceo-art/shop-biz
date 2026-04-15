const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { paymentInitSchema, refundRequestSchema } = require('../../shared/validators');
const {
  initiatePayment,
  handleStripeWebhook,
  handleTamaraWebhook,
  getPaymentStatus,
  requestRefund,
  processRefund,
  getPaymentHistory,
} = require('../controllers/paymentController');

// Webhooks (no auth - verified by service)
router.post('/webhook/stripe', express.raw({ type: 'application/json' }), handleStripeWebhook);
router.post('/webhook/tamara', handleTamaraWebhook);

// Buyer routes
router.post('/initiate', auth, authorize('buyer'), validate(paymentInitSchema), initiatePayment);
router.get('/order/:orderId', auth, getPaymentStatus);
router.post('/refund', auth, authorize('buyer'), validate(refundRequestSchema), requestRefund);
router.get('/history', auth, authorize('buyer'), getPaymentHistory);

// Admin routes
router.put('/refund/:id', auth, authorize('admin'), processRefund);

module.exports = router;
