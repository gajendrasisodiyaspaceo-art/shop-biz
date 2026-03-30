const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { categorySchema, updateUserStatusSchema } = require('../../shared/validators');
const {
  getDashboard,
  getVerifications,
  updateVerification,
  getUsers,
  updateUserStatus,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getNotifications,
  markNotificationRead,
} = require('../controllers/adminController');

// All admin routes require auth + admin role
router.use(auth, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/verifications', getVerifications);
router.put('/verifications/:id', updateVerification);
router.get('/users', getUsers);
router.put('/users/:id/status', validate(updateUserStatusSchema), updateUserStatus);
router.get('/categories', getCategories);
router.post('/categories', validate(categorySchema), createCategory);
router.put('/categories/:id', validate(categorySchema), updateCategory);
router.delete('/categories/:id', deleteCategory);
router.get('/notifications', getNotifications);
router.put('/notifications/:id/read', markNotificationRead);

module.exports = router;
