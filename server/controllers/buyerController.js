const { Op } = require('sequelize');
const db = require('../models');

const getProfile = async (req, res, next) => {
  try {
    const profile = await db.BusinessProfile.findOne({
      where: { userId: req.user.id },
      include: [{
        model: db.User,
        as: 'user',
        attributes: { exclude: ['password', 'refreshToken'] },
      }],
    });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Business profile not found' });
    }

    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const profile = await db.BusinessProfile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Business profile not found' });
    }

    const { companyName, companyNameAr, industry, businessAddress, contactPhone, preferredPaymentTerms } = req.body;
    await profile.update({ companyName, companyNameAr, industry, businessAddress, contactPhone, preferredPaymentTerms });

    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const buyerId = req.user.id;

    const [totalOrders, activeOrders, pendingQuotes, deliveredOrders] = await Promise.all([
      db.Order.count({ where: { buyerId } }),
      db.Order.count({ where: { buyerId, status: { [Op.in]: ['pending', 'confirmed', 'processing', 'shipped'] } } }),
      db.Quote.count({ where: { buyerId, status: 'requested' } }),
      db.Order.count({ where: { buyerId, status: 'delivered' } }),
    ]);

    const recentOrders = await db.Order.findAll({
      where: { buyerId },
      include: [
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: 5,
    });

    res.json({
      success: true,
      data: { totalOrders, activeOrders, pendingQuotes, deliveredOrders, recentOrders },
    });
  } catch (error) {
    next(error);
  }
};

// Delivery Addresses
const getAddresses = async (req, res, next) => {
  try {
    const addresses = await db.DeliveryAddress.findAll({
      where: { userId: req.user.id },
      order: [['isDefault', 'DESC'], ['createdAt', 'DESC']],
    });

    res.json({ success: true, data: addresses });
  } catch (error) {
    next(error);
  }
};

const createAddress = async (req, res, next) => {
  try {
    const { label, address, city, country, isDefault } = req.body;

    if (isDefault) {
      await db.DeliveryAddress.update(
        { isDefault: false },
        { where: { userId: req.user.id, isDefault: true } }
      );
    }

    const deliveryAddress = await db.DeliveryAddress.create({
      userId: req.user.id,
      label,
      address,
      city,
      country,
      isDefault: isDefault || false,
    });

    res.status(201).json({ success: true, data: deliveryAddress });
  } catch (error) {
    next(error);
  }
};

const updateAddress = async (req, res, next) => {
  try {
    const deliveryAddress = await db.DeliveryAddress.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!deliveryAddress) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    const { label, address, city, country, isDefault } = req.body;

    if (isDefault) {
      await db.DeliveryAddress.update(
        { isDefault: false },
        { where: { userId: req.user.id, isDefault: true, id: { [Op.ne]: deliveryAddress.id } } }
      );
    }

    await deliveryAddress.update({ label, address, city, country, isDefault });

    res.json({ success: true, data: deliveryAddress });
  } catch (error) {
    next(error);
  }
};

const deleteAddress = async (req, res, next) => {
  try {
    const deliveryAddress = await db.DeliveryAddress.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!deliveryAddress) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    await deliveryAddress.destroy();

    res.json({ success: true, message: 'Address deleted' });
  } catch (error) {
    next(error);
  }
};

// Quotes
const requestQuote = async (req, res, next) => {
  try {
    const { vendorId, notes, items } = req.body;

    const vendor = await db.User.findOne({ where: { id: vendorId, role: 'vendor', status: 'approved' } });
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const productIds = items.map((i) => i.productId);
    const products = await db.Product.findAll({
      where: { id: { [Op.in]: productIds }, vendorId, status: 'active' },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ success: false, message: 'Some products are invalid or inactive' });
    }

    const quote = await db.Quote.create({
      buyerId: req.user.id,
      vendorId,
      notes,
      status: 'requested',
    });

    await db.QuoteItem.bulkCreate(
      items.map((item) => ({
        quoteId: quote.id,
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
      }))
    );

    await db.Notification.create({
      userId: vendorId,
      type: 'quote_request',
      title: 'New Quote Request',
      message: `You have received a new quote request with ${items.length} item(s).`,
    });

    const fullQuote = await db.Quote.findByPk(quote.id, {
      include: [{ model: db.QuoteItem, as: 'items', include: [{ model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr'] }] }],
    });

    res.status(201).json({ success: true, data: fullQuote });
  } catch (error) {
    next(error);
  }
};

const getQuotes = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { buyerId: req.user.id };

    if (status) where.status = status;

    const { rows, count } = await db.Quote.findAndCountAll({
      where,
      include: [
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
        {
          model: db.QuoteItem,
          as: 'items',
          include: [{ model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr', 'basePrice'] }],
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

const compareQuotes = async (req, res, next) => {
  try {
    const { productId } = req.query;

    if (!productId) {
      return res.status(400).json({ success: false, message: 'productId is required' });
    }

    const quotes = await db.Quote.findAll({
      where: { buyerId: req.user.id, status: 'responded' },
      include: [
        {
          model: db.QuoteItem,
          as: 'items',
          where: { productId },
          include: [{ model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr'] }],
        },
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
    });

    res.json({ success: true, data: quotes });
  } catch (error) {
    next(error);
  }
};

// Orders
const createOrder = async (req, res, next) => {
  try {
    const { vendorId, deliveryAddressId, paymentTerms, notes, quoteId, items } = req.body;

    const vendor = await db.User.findOne({ where: { id: vendorId, role: 'vendor', status: 'approved' } });
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const address = await db.DeliveryAddress.findOne({
      where: { id: deliveryAddressId, userId: req.user.id },
    });
    if (!address) {
      return res.status(404).json({ success: false, message: 'Delivery address not found' });
    }

    const productIds = items.map((i) => i.productId);
    const products = await db.Product.findAll({
      where: { id: { [Op.in]: productIds }, vendorId, status: 'active' },
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ success: false, message: 'Some products are invalid or inactive' });
    }

    let subtotal = 0;
    const orderItems = items.map((item) => {
      const totalPrice = parseFloat(item.unitPrice) * item.quantity;
      subtotal += totalPrice;
      return {
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice,
      };
    });

    const taxAmount = 0;
    const totalAmount = subtotal + taxAmount;

    const order = await db.Order.create({
      buyerId: req.user.id,
      vendorId,
      quoteId: quoteId || null,
      deliveryAddressId,
      subtotal,
      taxAmount,
      totalAmount,
      paymentTerms,
      notes,
      status: 'pending',
    });

    await db.OrderItem.bulkCreate(
      orderItems.map((item) => ({ ...item, orderId: order.id }))
    );

    if (quoteId) {
      await db.Quote.update({ status: 'accepted' }, { where: { id: quoteId, buyerId: req.user.id } });
    }

    await db.Notification.create({
      userId: vendorId,
      type: 'new_order',
      title: 'New Order Received',
      message: `New order ${order.poNumber} has been placed.`,
    });

    const fullOrder = await db.Order.findByPk(order.id, {
      include: [
        { model: db.OrderItem, as: 'items', include: [{ model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr'] }] },
        { model: db.DeliveryAddress, as: 'deliveryAddress' },
      ],
    });

    res.status(201).json({ success: true, data: fullOrder });
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { buyerId: req.user.id };

    if (status) where.status = status;

    const { rows, count } = await db.Order.findAndCountAll({
      where,
      include: [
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

const getOrder = async (req, res, next) => {
  try {
    const order = await db.Order.findOne({
      where: { id: req.params.id, buyerId: req.user.id },
      include: [
        {
          model: db.OrderItem,
          as: 'items',
          include: [
            { model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr', 'images'] },
            { model: db.ProductVariant, as: 'variant', attributes: ['id', 'sku', 'attributes'] },
          ],
        },
        { model: db.DeliveryAddress, as: 'deliveryAddress' },
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
        { model: db.Quote, as: 'quote', attributes: ['id', 'status', 'totalAmount'] },
      ],
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const getPurchaseHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { rows, count } = await db.Order.findAndCountAll({
      where: { buyerId: req.user.id, status: { [Op.in]: ['delivered', 'receipt_confirmed'] } },
      include: [
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
        {
          model: db.OrderItem,
          as: 'items',
          include: [{ model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr'] }],
        },
      ],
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

const getInvoices = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { buyerId: req.user.id };

    if (status) where.status = status;

    const { rows, count } = await db.Invoice.findAndCountAll({
      where,
      include: [
        {
          model: db.Order,
          as: 'order',
          attributes: ['id', 'poNumber'],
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

const createDispute = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const order = await db.Order.findOne({
      where: { id, buyerId: req.user.id },
    });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const existingDispute = await db.Dispute.findOne({ where: { orderId: id, status: { [Op.in]: ['open', 'under_review'] } } });
    if (existingDispute) {
      return res.status(400).json({ success: false, message: 'An active dispute already exists for this order' });
    }

    const dispute = await db.Dispute.create({
      orderId: id,
      raisedBy: req.user.id,
      reason,
      status: 'open',
    });

    // Notify all admins
    const admins = await db.User.findAll({ where: { role: 'admin' } });
    await db.Notification.bulkCreate(
      admins.map(admin => ({
        userId: admin.id,
        type: 'new_dispute',
        title: 'New Dispute',
        message: `A dispute has been raised for order ${order.poNumber}.`,
      }))
    );

    res.status(201).json({ success: true, data: dispute });
  } catch (error) {
    next(error);
  }
};

const confirmReceipt = async (req, res, next) => {
  try {
    const order = await db.Order.findOne({
      where: { id: req.params.id, buyerId: req.user.id, status: 'delivered' },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found or not in delivered status' });
    }

    const { qualityVerified, notes } = req.body;

    await order.update({
      status: 'receipt_confirmed',
      deliveryConfirmedAt: new Date(),
      deliveryConfirmedBy: req.user.id,
      qualityVerified: qualityVerified || false,
      notes: notes ? `${order.notes || ''}\n[Receipt Note]: ${notes}`.trim() : order.notes,
    });

    await db.Notification.create({
      userId: order.vendorId,
      type: 'receipt_confirmed',
      title: 'Delivery Confirmed',
      message: `Buyer has confirmed receipt of order ${order.poNumber}.`,
    });

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const reorderFromHistory = async (req, res, next) => {
  try {
    const order = await db.Order.findOne({
      where: { id: req.params.id, buyerId: req.user.id },
      include: [
        {
          model: db.OrderItem,
          as: 'items',
          include: [
            { model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr', 'basePrice', 'status', 'images'] },
            { model: db.ProductVariant, as: 'variant', attributes: ['id', 'sku', 'attributes', 'price', 'stock'] },
          ],
        },
      ],
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const cartItems = [];
    const unavailableItems = [];

    for (const item of order.items) {
      if (item.product && item.product.status === 'active') {
        const currentPrice = item.variant ? item.variant.price : item.product.basePrice;
        cartItems.push({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: parseFloat(currentPrice),
          product: item.product,
          variant: item.variant,
        });
      } else {
        unavailableItems.push({
          productId: item.productId,
          productName: item.product ? item.product.name : 'Unknown',
          reason: 'Product no longer available',
        });
      }
    }

    res.json({
      success: true,
      data: {
        vendorId: order.vendorId,
        cartItems,
        unavailableItems,
      },
    });
  } catch (error) {
    next(error);
  }
};

const createReview = async (req, res, next) => {
  try {
    const order = await db.Order.findOne({
      where: {
        id: req.params.id,
        buyerId: req.user.id,
        status: { [Op.in]: ['delivered', 'receipt_confirmed'] },
      },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found or not eligible for review' });
    }

    const existingReview = await db.Review.findOne({ where: { orderId: order.id } });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'Review already exists for this order' });
    }

    const { rating, comment } = req.body;

    const review = await db.Review.create({
      orderId: order.id,
      buyerId: req.user.id,
      vendorId: order.vendorId,
      rating,
      comment,
    });

    await db.Notification.create({
      userId: order.vendorId,
      type: 'new_review',
      title: 'New Review',
      message: `You received a ${rating}-star review for order ${order.poNumber}.`,
    });

    res.status(201).json({ success: true, data: review });
  } catch (error) {
    next(error);
  }
};

const getBuyerAnalytics = async (req, res, next) => {
  try {
    const buyerId = req.user.id;
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // Spending by month
    const spendingByMonth = await db.Order.findAll({
      attributes: [
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'month'],
        [db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'spending'],
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'orderCount'],
      ],
      where: { buyerId, status: 'delivered', createdAt: { [Op.gte]: sixMonthsAgo } },
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at'))],
      order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'ASC']],
      raw: true,
    });

    // Spending by vendor
    const spendingByVendor = await db.Order.findAll({
      attributes: [
        'vendorId',
        [db.sequelize.fn('SUM', db.sequelize.col('Order.total_amount')), 'totalSpent'],
        [db.sequelize.fn('COUNT', db.sequelize.col('Order.id')), 'orderCount'],
      ],
      where: { buyerId, status: 'delivered' },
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

    // Most purchased products
    const topProducts = await db.OrderItem.findAll({
      attributes: [
        'productId',
        [db.sequelize.fn('SUM', db.sequelize.col('OrderItem.quantity')), 'totalQty'],
        [db.sequelize.fn('SUM', db.sequelize.col('OrderItem.total_price')), 'totalSpent'],
      ],
      include: [
        {
          model: db.Order,
          as: 'order',
          where: { buyerId, status: 'delivered' },
          attributes: [],
        },
        { model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr'] },
      ],
      group: ['productId', 'product.id'],
      order: [[db.sequelize.fn('SUM', db.sequelize.col('OrderItem.total_price')), 'DESC']],
      limit: 10,
      raw: false,
    });

    res.json({
      success: true,
      data: { spendingByMonth, spendingByVendor, topProducts },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
