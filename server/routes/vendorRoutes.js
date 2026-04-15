const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const {
  productSchema,
  productUpdateSchema,
  variantSchema,
  variantUpdateSchema,
  bulkPricingSchema,
  vendorProfileUpdateSchema,
  quoteResponseSchema,
  invoiceUpdateSchema,
  orderStatusUpdateSchema,
  vendorTermsSchema,
} = require('../../shared/validators');
const {
  getProfile,
  updateProfile,
  getDashboard,
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  createVariant,
  updateVariant,
  deleteVariant,
  setBulkPricing,
  getAnalytics,
  getInventory,
  getCategories,
  getQuotes,
  respondToQuote,
  getOrders,
  getOrder,
  updateOrderStatus,
  createInvoice,
  getInvoices,
  updateInvoiceStatus,
  getVendorCommissions,
  getTerms,
  updateTerms,
} = require('../controllers/vendorController');

// All vendor routes require auth + vendor role
router.use(auth, authorize('vendor'));

// Profile
router.get('/profile', getProfile);
router.put('/profile', validate(vendorProfileUpdateSchema), updateProfile);

// Dashboard
router.get('/dashboard', getDashboard);

// Products
router.get('/products', getProducts);
router.get('/products/:id', getProduct);
router.post('/products', upload.array('images', 10), validate(productSchema), createProduct);
router.put('/products/:id', upload.array('images', 10), validate(productUpdateSchema), updateProduct);
router.delete('/products/:id', deleteProduct);

// Variants
router.post('/products/:id/variants', upload.array('images', 5), validate(variantSchema), createVariant);
router.put('/variants/:id', upload.array('images', 5), validate(variantUpdateSchema), updateVariant);
router.delete('/variants/:id', deleteVariant);

// Bulk pricing
router.post('/products/:id/bulk-pricing', validate(bulkPricingSchema), setBulkPricing);

// Analytics
router.get('/analytics', getAnalytics);

// Inventory
router.get('/inventory', getInventory);

// Categories (for dropdowns)
router.get('/categories', getCategories);

// Quotes
router.get('/quotes', getQuotes);
router.put('/quotes/:id', validate(quoteResponseSchema), respondToQuote);

// Orders
router.get('/orders', getOrders);
router.get('/orders/:id', getOrder);
router.put('/orders/:id/status', validate(orderStatusUpdateSchema), updateOrderStatus);

// Invoices
router.post('/orders/:id/invoice', createInvoice);
router.get('/invoices', getInvoices);
router.put('/invoices/:id/status', validate(invoiceUpdateSchema), updateInvoiceStatus);

// Commissions
router.get('/commissions', getVendorCommissions);

// Business Terms
router.get('/terms', getTerms);
router.put('/terms', validate(vendorTermsSchema), updateTerms);

// Analytics sales
router.get('/analytics/sales', getAnalytics);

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
