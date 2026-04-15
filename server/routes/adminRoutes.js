const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  categorySchema,
  updateUserStatusSchema,
  commissionConfigSchema,
  platformContentSchema,
  platformContentUpdateSchema,
} = require('../../shared/validators');
const { auditLog } = require('../middleware/audit');
const {
  getDashboard,
  getVerifications,
  updateVerification,
  getUsers,
  updateUserStatus,
  updateUser,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getNotifications,
  markNotificationRead,
  getOrders,
  getCommissions,
  updateCommissionConfig,
  getTransactions,
  getDisputes,
  resolveDispute,
  getAdvancedAnalytics,
  getContent,
  createContent,
  updateContent,
  deleteContent,
  getVendorPerformance,
  getVendorPerformanceDetail,
  getAuditLogs,
  getComplianceDashboard,
} = require('../controllers/adminController');

// All admin routes require auth + admin role
router.use(auth, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/verifications', getVerifications);
router.put('/verifications/:id', auditLog('verification', 'user'), updateVerification);
router.get('/users', getUsers);
router.put('/users/:id', auditLog('update', 'user'), updateUser);
router.put('/users/:id/status', validate(updateUserStatusSchema), auditLog('status_change', 'user'), updateUserStatus);
router.get('/categories', getCategories);
router.post('/categories', validate(categorySchema), createCategory);
router.put('/categories/:id', validate(categorySchema), updateCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationRead);

// Orders & Transactions
router.get('/orders', getOrders);
router.get('/transactions', getTransactions);

// Commissions
router.get('/commissions', getCommissions);
router.put('/commissions/config', validate(commissionConfigSchema), auditLog('update', 'commission_config'), updateCommissionConfig);
router.put('/commissions/:id/collect', async (req, res, next) => {
  try {
    const commission = await require('../models').Commission.findByPk(req.params.id);
    if (!commission) return res.status(404).json({ success: false, message: 'Commission not found' });
    if (commission.status === 'collected') return res.status(400).json({ success: false, message: 'Already collected' });
    commission.status = 'collected';
    await commission.save();
    res.json({ success: true, data: commission });
  } catch (error) { next(error); }
});

// Disputes
router.get('/disputes', getDisputes);
router.put('/disputes/:id', auditLog('update', 'dispute'), resolveDispute);

// Analytics
router.get('/analytics', getAdvancedAnalytics);

// Content Management
router.get('/content', getContent);
router.post('/content', validate(platformContentSchema), createContent);
router.put('/content/:id', validate(platformContentUpdateSchema), updateContent);
router.delete('/content/:id', deleteContent);

// Vendor Performance
router.get('/vendors/performance', getVendorPerformance);
router.get('/vendors/:id/performance', getVendorPerformanceDetail);

// Audit & Compliance
router.get('/audit-logs', getAuditLogs);
router.get('/compliance', getComplianceDashboard);

module.exports = router;
