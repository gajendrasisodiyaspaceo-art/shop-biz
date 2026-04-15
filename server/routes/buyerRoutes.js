const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  deliveryAddressSchema,
  deliveryAddressUpdateSchema,
  quoteRequestSchema,
  orderSchema,
  buyerProfileUpdateSchema,
  disputeSchema,
  receiptConfirmSchema,
  reviewSchema,
} = require('../../shared/validators');
const {
  getProfile,
  updateProfile,
  getDashboard,
  getAddresses,
  createAddress,
  updateAddress,
  deleteAddress,
  requestQuote,
  getQuotes,
  compareQuotes,
  createOrder,
  getOrders,
  getOrder,
  getPurchaseHistory,
  getInvoices,
  createDispute,
  confirmReceipt,
  reorderFromHistory,
  createReview,
  getBuyerAnalytics,
} = require('../controllers/buyerController');

router.use(auth, authorize('buyer'));

// Profile
router.get('/profile', getProfile);
router.put('/profile', validate(buyerProfileUpdateSchema), updateProfile);

// Dashboard
router.get('/dashboard', getDashboard);

// Addresses
router.get('/addresses', getAddresses);
router.post('/addresses', validate(deliveryAddressSchema), createAddress);
router.put('/addresses/:id', validate(deliveryAddressUpdateSchema), updateAddress);
router.delete('/addresses/:id', deleteAddress);

// Quotes
router.post('/quotes', validate(quoteRequestSchema), requestQuote);
router.get('/quotes', getQuotes);
router.get('/quotes/compare', compareQuotes);

// Orders
router.post('/orders', validate(orderSchema), createOrder);
router.get('/orders', getOrders);
router.get('/orders/:id', getOrder);
router.post('/orders/:id/dispute', validate(disputeSchema), createDispute);
router.post('/orders/:id/confirm-receipt', validate(receiptConfirmSchema), confirmReceipt);
router.post('/orders/:id/reorder', reorderFromHistory);
router.post('/orders/:id/review', validate(reviewSchema), createReview);
router.get('/purchase-history', getPurchaseHistory);

// Invoices
router.get('/invoices', getInvoices);

// Analytics
router.get('/analytics', getBuyerAnalytics);

// Notifications
router.get('/notifications', async (req, res, next) => {
  try {
    const notifications = await require('../models').Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: 20,
    });
    res.json({ success: true, data: notifications });
  } catch (error) { next(error); }
});
router.put('/notifications/:id/read', async (req, res, next) => {
  try {
    await require('../models').Notification.update({ isRead: true }, { where: { id: req.params.id, userId: req.user.id } });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) { next(error); }
});

module.exports = router;
