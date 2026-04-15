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

const getOrders = async (req, res, next) => {
  try {
    const { status, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (status) where.status = status;
    if (search) {
      where[Op.or] = [
        { poNumber: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await db.Order.findAndCountAll({
      where,
      include: [
        {
          model: db.User,
          as: 'buyer',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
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

const getCommissions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (status) where.status = status;

    const { rows, count } = await db.Commission.findAndCountAll({
      where,
      include: [
        {
          model: db.Order,
          as: 'order',
          attributes: ['id', 'poNumber', 'totalAmount', 'status'],
          include: [{
            model: db.Payment,
            as: 'payments',
            attributes: ['id', 'status', 'paymentMethod', 'paidAt', 'amount'],
            required: false,
          }],
        },
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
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

const updateCommissionConfig = async (req, res, next) => {
  try {
    const { commissionRate } = req.body;
    await db.SystemConfig.upsert({
      key: 'commission_rate',
      value: commissionRate.toString(),
      description: 'Platform commission rate percentage',
    });
    res.json({ success: true, data: { commissionRate }, message: 'Commission rate updated' });
  } catch (error) {
    next(error);
  }
};

const getDisputes = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};
    if (status) where.status = status;

    const { rows, count } = await db.Dispute.findAndCountAll({
      where,
      include: [
        { model: db.Order, as: 'order', attributes: ['id', 'poNumber', 'totalAmount'] },
        {
          model: db.User,
          as: 'raisedByUser',
          attributes: ['id', 'firstName', 'lastName'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: { total: count, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(count / limit) },
    });
  } catch (error) {
    next(error);
  }
};

const resolveDispute = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, resolution } = req.body;

    const dispute = await db.Dispute.findByPk(id);
    if (!dispute) {
      return res.status(404).json({ success: false, message: 'Dispute not found' });
    }

    await dispute.update({
      status,
      resolution,
      resolvedBy: req.user.id,
      resolvedAt: new Date(),
    });

    await db.Notification.create({
      userId: dispute.raisedBy,
      type: 'dispute_resolved',
      title: 'Dispute Updated',
      message: `Your dispute has been ${status}.`,
    });

    res.json({ success: true, data: dispute });
  } catch (error) {
    next(error);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    const [totalOrders, totalRevenue, totalCommissions, pendingCommissions, commissionConfig] = await Promise.all([
      db.Order.count(),
      db.Order.sum('totalAmount', { where: { status: 'delivered' } }),
      db.Commission.sum('commissionAmount'),
      db.Commission.sum('commissionAmount', { where: { status: 'pending' } }),
      db.SystemConfig.findOne({ where: { key: 'commission_rate' } }),
    ]);

    res.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue: totalRevenue || 0,
        totalCommissions: totalCommissions || 0,
        pendingCommissions: pendingCommissions || 0,
        commissionRate: commissionConfig ? parseFloat(commissionConfig.value) : 5,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getAdvancedAnalytics = async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // Revenue by month
    const revenueByMonth = await db.Order.findAll({
      attributes: [
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'month'],
        [db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'revenue'],
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'orderCount'],
      ],
      where: { status: 'delivered', createdAt: { [Op.gte]: sixMonthsAgo } },
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at'))],
      order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'ASC']],
      raw: true,
    });

    // Top vendors by revenue
    const topVendors = await db.Order.findAll({
      attributes: [
        'vendorId',
        [db.sequelize.fn('SUM', db.sequelize.col('Order.total_amount')), 'totalRevenue'],
        [db.sequelize.fn('COUNT', db.sequelize.col('Order.id')), 'orderCount'],
      ],
      where: { status: 'delivered' },
      include: [{
        model: db.User,
        as: 'vendor',
        attributes: ['id'],
        include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
      }],
      group: ['vendorId', 'vendor.id', 'vendor->businessProfile.id'],
      order: [[db.sequelize.fn('SUM', db.sequelize.col('Order.total_amount')), 'DESC']],
      limit: 10,
      raw: false,
    });

    // User growth by month
    const userGrowth = await db.User.findAll({
      attributes: [
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'month'],
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
      ],
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at'))],
      order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'ASC']],
      raw: true,
    });

    // Commission trends
    const commissionTrends = await db.Commission.findAll({
      attributes: [
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'month'],
        [db.sequelize.fn('SUM', db.sequelize.col('commission_amount')), 'total'],
      ],
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at'))],
      order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'ASC']],
      raw: true,
    });

    // Average order value
    const avgOrderValue = await db.Order.findOne({
      attributes: [[db.sequelize.fn('AVG', db.sequelize.col('total_amount')), 'avg']],
      where: { status: 'delivered' },
      raw: true,
    });

    res.json({
      success: true,
      data: {
        revenueByMonth,
        topVendors,
        userGrowth,
        commissionTrends,
        avgOrderValue: avgOrderValue?.avg ? parseFloat(avgOrderValue.avg) : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, status, role } = req.body;

    const user = await db.User.findByPk(id, {
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
    });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.role === 'admin' && user.id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Cannot modify other admin accounts' });
    }

    // Check email uniqueness if changed
    if (email && email !== user.email) {
      const existing = await db.User.findOne({ where: { email } });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Email already in use' });
      }
    }

    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (email !== undefined) updateData.email = email;
    if (status !== undefined && user.role !== 'admin') updateData.status = status;
    if (role !== undefined && user.role !== 'admin') updateData.role = role;

    await user.update(updateData);

    // Update business profile if provided
    const { companyName, companyNameAr, industry, businessAddress, contactPhone } = req.body;
    if (user.businessProfile && (companyName || companyNameAr || industry || businessAddress || contactPhone)) {
      const profileUpdate = {};
      if (companyName !== undefined) profileUpdate.companyName = companyName;
      if (companyNameAr !== undefined) profileUpdate.companyNameAr = companyNameAr;
      if (industry !== undefined) profileUpdate.industry = industry;
      if (businessAddress !== undefined) profileUpdate.businessAddress = businessAddress;
      if (contactPhone !== undefined) profileUpdate.contactPhone = contactPhone;
      await user.businessProfile.update(profileUpdate);
    }

    const updated = await db.User.findByPk(id, {
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// Platform Content Management
const getContent = async (req, res, next) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};
    if (type) where.type = type;

    const { rows, count } = await db.PlatformContent.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['updatedAt', 'DESC']],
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

const createContent = async (req, res, next) => {
  try {
    const { key, title, titleAr, content, contentAr, type, isPublished } = req.body;

    const existing = await db.PlatformContent.findOne({ where: { key } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Content with this key already exists' });
    }

    const platformContent = await db.PlatformContent.create({
      key, title, titleAr, content, contentAr,
      type: type || 'page',
      isPublished: isPublished || false,
    });

    res.status(201).json({ success: true, data: platformContent });
  } catch (error) {
    next(error);
  }
};

const updateContent = async (req, res, next) => {
  try {
    const platformContent = await db.PlatformContent.findByPk(req.params.id);
    if (!platformContent) {
      return res.status(404).json({ success: false, message: 'Content not found' });
    }

    const { title, titleAr, content, contentAr, type, isPublished } = req.body;
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (titleAr !== undefined) updateData.titleAr = titleAr;
    if (content !== undefined) updateData.content = content;
    if (contentAr !== undefined) updateData.contentAr = contentAr;
    if (type !== undefined) updateData.type = type;
    if (isPublished !== undefined) updateData.isPublished = isPublished;

    await platformContent.update(updateData);
    res.json({ success: true, data: platformContent });
  } catch (error) {
    next(error);
  }
};

const deleteContent = async (req, res, next) => {
  try {
    const platformContent = await db.PlatformContent.findByPk(req.params.id);
    if (!platformContent) {
      return res.status(404).json({ success: false, message: 'Content not found' });
    }
    await platformContent.destroy();
    res.json({ success: true, message: 'Content deleted' });
  } catch (error) {
    next(error);
  }
};

// Vendor Performance Monitoring
const getVendorPerformance = async (req, res, next) => {
  try {
    const vendors = await db.User.findAll({
      where: { role: 'vendor', status: 'approved' },
      attributes: ['id'],
      include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr', 'industry'] }],
    });

    const performance = await Promise.all(vendors.map(async (vendor) => {
      const [totalOrders, deliveredOrders, cancelledOrders, totalRevenue, avgRating, reviewCount] = await Promise.all([
        db.Order.count({ where: { vendorId: vendor.id } }),
        db.Order.count({ where: { vendorId: vendor.id, status: { [Op.in]: ['delivered', 'receipt_confirmed'] } } }),
        db.Order.count({ where: { vendorId: vendor.id, status: 'cancelled' } }),
        db.Order.sum('totalAmount', { where: { vendorId: vendor.id, status: { [Op.in]: ['delivered', 'receipt_confirmed'] } } }),
        db.Review.findOne({
          attributes: [[db.sequelize.fn('AVG', db.sequelize.col('rating')), 'avgRating']],
          where: { vendorId: vendor.id },
          raw: true,
        }),
        db.Review.count({ where: { vendorId: vendor.id } }),
      ]);

      const fulfillmentRate = totalOrders > 0 ? ((deliveredOrders / totalOrders) * 100).toFixed(1) : 0;

      return {
        vendorId: vendor.id,
        companyName: vendor.businessProfile?.companyName,
        companyNameAr: vendor.businessProfile?.companyNameAr,
        industry: vendor.businessProfile?.industry,
        totalOrders,
        deliveredOrders,
        cancelledOrders,
        fulfillmentRate: parseFloat(fulfillmentRate),
        totalRevenue: totalRevenue || 0,
        avgRating: avgRating?.avgRating ? parseFloat(parseFloat(avgRating.avgRating).toFixed(1)) : null,
        reviewCount,
      };
    }));

    res.json({ success: true, data: performance });
  } catch (error) {
    next(error);
  }
};

const getVendorPerformanceDetail = async (req, res, next) => {
  try {
    const { id } = req.params;
    const vendor = await db.User.findOne({
      where: { id, role: 'vendor' },
      attributes: ['id'],
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
    });

    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const [totalOrders, deliveredOrders, totalRevenue, avgRating, recentReviews, monthlyRevenue, activeProducts] = await Promise.all([
      db.Order.count({ where: { vendorId: id } }),
      db.Order.count({ where: { vendorId: id, status: { [Op.in]: ['delivered', 'receipt_confirmed'] } } }),
      db.Order.sum('totalAmount', { where: { vendorId: id, status: { [Op.in]: ['delivered', 'receipt_confirmed'] } } }),
      db.Review.findOne({
        attributes: [[db.sequelize.fn('AVG', db.sequelize.col('rating')), 'avgRating']],
        where: { vendorId: id },
        raw: true,
      }),
      db.Review.findAll({
        where: { vendorId: id },
        include: [{
          model: db.User, as: 'buyer', attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName'] }],
        }],
        order: [['createdAt', 'DESC']],
        limit: 10,
      }),
      db.Order.findAll({
        attributes: [
          [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'month'],
          [db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'revenue'],
        ],
        where: { vendorId: id, status: { [Op.in]: ['delivered', 'receipt_confirmed'] }, createdAt: { [Op.gte]: sixMonthsAgo } },
        group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at'))],
        order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'ASC']],
        raw: true,
      }),
      db.Product.count({ where: { vendorId: id, status: 'active' } }),
    ]);

    res.json({
      success: true,
      data: {
        vendor: vendor.businessProfile,
        totalOrders,
        deliveredOrders,
        fulfillmentRate: totalOrders > 0 ? ((deliveredOrders / totalOrders) * 100).toFixed(1) : 0,
        totalRevenue: totalRevenue || 0,
        avgRating: avgRating?.avgRating ? parseFloat(parseFloat(avgRating.avgRating).toFixed(1)) : null,
        recentReviews,
        monthlyRevenue,
        activeProducts,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Audit Logs
const getAuditLogs = async (req, res, next) => {
  try {
    const { userId, action, entity, startDate, endDate, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;
    const where = {};

    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (entity) where.entity = entity;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt[Op.gte] = new Date(startDate);
      if (endDate) where.createdAt[Op.lte] = new Date(endDate);
    }

    const { rows, count } = await db.AuditLog.findAndCountAll({
      where,
      include: [{
        model: db.User,
        as: 'user',
        attributes: ['id', 'firstName', 'lastName', 'email', 'role'],
      }],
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

const getComplianceDashboard = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [totalUsers, verifiedUsers, pendingVerifications, totalAuditLogs, recentLogins, recentActions] = await Promise.all([
      db.User.count({ where: { role: { [Op.ne]: 'admin' } } }),
      db.BusinessProfile.count({ where: { verificationStatus: 'verified' } }),
      db.BusinessProfile.count({ where: { verificationStatus: 'pending' } }),
      db.AuditLog.count(),
      db.AuditLog.count({ where: { action: 'login', createdAt: { [Op.gte]: thirtyDaysAgo } } }),
      db.AuditLog.findAll({
        where: { createdAt: { [Op.gte]: thirtyDaysAgo } },
        attributes: [
          'action',
          [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
        ],
        group: ['action'],
        raw: true,
      }),
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        verifiedUsers,
        pendingVerifications,
        verificationRate: totalUsers > 0 ? ((verifiedUsers / totalUsers) * 100).toFixed(1) : 0,
        totalAuditLogs,
        recentLogins,
        actionBreakdown: recentActions,
      },
    });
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
  getDisputes,
  resolveDispute,
  getTransactions,
  getAdvancedAnalytics,
  getContent,
  createContent,
  updateContent,
  deleteContent,
  getVendorPerformance,
  getVendorPerformanceDetail,
  getAuditLogs,
  getComplianceDashboard,
};
