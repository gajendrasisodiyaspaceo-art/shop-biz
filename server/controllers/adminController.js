const { Op } = require('sequelize');
const db = require('../models');
const { sendAccountApprovedEmail, sendAccountRejectedEmail } = require('../utils/email');

const getDashboard = async (req, res, next) => {
  try {
    const [totalBuyers, totalVendors, pendingVerifications, totalCategories] = await Promise.all([
      db.User.count({ where: { role: 'buyer' } }),
      db.User.count({ where: { role: 'vendor' } }),
      db.BusinessProfile.count({ where: { verificationStatus: 'pending' } }),
      db.Category.count(),
    ]);

    res.json({
      success: true,
      data: {
        totalBuyers,
        totalVendors,
        pendingVerifications,
        totalCategories,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getVerifications = async (req, res, next) => {
  try {
    const { status = 'pending', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { rows, count } = await db.BusinessProfile.findAndCountAll({
      where: { verificationStatus: status },
      include: [{
        model: db.User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email', 'role', 'status', 'createdAt'],
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'ASC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateVerification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    const profile = await db.BusinessProfile.findByPk(id, {
      include: [{ model: db.User, as: 'user' }],
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Business profile not found' });
    }

    if (status === 'approved') {
      await profile.update({ verificationStatus: 'verified' });
      await profile.user.update({ status: 'approved' });
      await sendAccountApprovedEmail(profile.user.email, profile.companyName);
      await db.Notification.create({
        userId: profile.userId,
        type: 'account_approved',
        title: 'Account Approved',
        message: 'Your business account has been verified and approved.',
      });
    } else if (status === 'rejected') {
      await profile.update({
        verificationStatus: 'rejected',
        rejectionReason: rejectionReason || 'Documents not sufficient',
      });
      await profile.user.update({ status: 'rejected' });
      await sendAccountRejectedEmail(profile.user.email, profile.companyName, rejectionReason);
      await db.Notification.create({
        userId: profile.userId,
        type: 'account_rejected',
        title: 'Account Rejected',
        message: `Your account was rejected. Reason: ${rejectionReason}`,
      });
    }

    res.json({ success: true, message: `Business ${status} successfully` });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const { role, status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { role: { [Op.ne]: 'admin' } };

    if (role) where.role = role;
    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await db.User.findAndCountAll({
      where,
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const user = await db.User.findByPk(id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ success: false, message: 'Cannot modify admin account' });
    }

    await user.update({ status });

    await db.Notification.create({
      userId: user.id,
      type: 'account_status_change',
      title: 'Account Status Updated',
      message: `Your account status has been changed to: ${status}`,
    });

    res.json({ success: true, message: `User status updated to ${status}` });
  } catch (error) {
    next(error);
  }
};

// Category CRUD
const getCategories = async (req, res, next) => {
  try {
    const categories = await db.Category.findAll({
      where: { parentId: null },
      include: [{
        model: db.Category,
        as: 'children',
        include: [{ model: db.Category, as: 'children' }],
      }],
      order: [['name', 'ASC']],
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

const createCategory = async (req, res, next) => {
  try {
    const { name, nameAr, parentId } = req.body;

    if (parentId) {
      const parent = await db.Category.findByPk(parentId);
      if (!parent) {
        return res.status(404).json({ success: false, message: 'Parent category not found' });
      }
    }

    const category = await db.Category.create({ name, nameAr, parentId: parentId || null });
    res.status(201).json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, nameAr, parentId } = req.body;

    const category = await db.Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await category.update({ name, nameAr, parentId });
    res.json({ success: true, data: category });
  } catch (error) {
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await db.Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const children = await db.Category.count({ where: { parentId: id } });
    if (children > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete category with subcategories' });
    }

    await category.destroy();
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};

// Notifications
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await db.Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
      limit: 20,
    });

    res.json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
};

const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.Notification.update({ isRead: true }, { where: { id, userId: req.user.id } });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
