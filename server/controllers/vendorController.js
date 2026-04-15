const { Op } = require('sequelize');
const path = require('path');
const db = require('../models');

const getFileUrl = (f) => {
  // S3 uploads have .location, local uploads have .path
  if (f.location) return f.location;
  // Convert absolute path to URL-friendly /uploads/... path
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (f.path && f.path.startsWith(uploadsDir)) {
    return '/uploads' + f.path.slice(uploadsDir.length).replace(/\\/g, '/');
  }
  return f.path;
};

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

    const { companyName, companyNameAr, industry, businessAddress, contactPhone } = req.body;
    await profile.update({ companyName, companyNameAr, industry, businessAddress, contactPhone });

    res.json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

const getDashboard = async (req, res, next) => {
  try {
    const vendorId = req.user.id;

    const [totalProducts, activeProducts, totalVariants, lowStockItems] = await Promise.all([
      db.Product.count({ where: { vendorId } }),
      db.Product.count({ where: { vendorId, status: 'active' } }),
      db.ProductVariant.count({
        include: [{ model: db.Product, as: 'product', where: { vendorId }, attributes: [] }],
      }),
      db.ProductVariant.count({
        where: { stock: { [Op.lt]: 10 } },
        include: [{ model: db.Product, as: 'product', where: { vendorId }, attributes: [] }],
      }),
    ]);

    res.json({
      success: true,
      data: { totalProducts, activeProducts, totalVariants, lowStockItems },
    });
  } catch (error) {
    next(error);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const { status, categoryId, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { vendorId: req.user.id };

    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { nameAr: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await db.Product.findAndCountAll({
      where,
      include: [
        { model: db.Category, as: 'category', attributes: ['id', 'name', 'nameAr'] },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    // Get variant counts for each product
    const productIds = rows.map(p => p.id);
    const variantCounts = await db.ProductVariant.findAll({
      attributes: [
        'productId',
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
      ],
      where: { productId: { [Op.in]: productIds } },
      group: ['productId'],
      raw: true,
    });
    const countMap = {};
    variantCounts.forEach(v => { countMap[v.productId] = parseInt(v.count); });

    const data = rows.map(p => ({
      ...p.toJSON(),
      variantCount: countMap[p.id] || 0,
    }));

    res.json({
      success: true,
      data,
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

const getProduct = async (req, res, next) => {
  try {
    const product = await db.Product.findOne({
      where: { id: req.params.id, vendorId: req.user.id },
      include: [
        { model: db.Category, as: 'category', attributes: ['id', 'name', 'nameAr'] },
        {
          model: db.ProductVariant,
          as: 'variants',
          include: [{ model: db.BulkPricingTier, as: 'bulkPricingTiers' }],
        },
        { model: db.BulkPricingTier, as: 'bulkPricingTiers' },
      ],
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, nameAr, description, descriptionAr, basePrice, minOrderQty, categoryId, status, specifications } = req.body;

    if (categoryId) {
      const category = await db.Category.findByPk(categoryId);
      if (!category) {
        return res.status(404).json({ success: false, message: 'Category not found' });
      }
    }

    const images = req.files ? req.files.filter(f => !f.mimetype.includes('pdf')).map(f => getFileUrl(f)) : [];
    const documents = req.files ? req.files.filter(f => f.mimetype.includes('pdf')).map(f => ({
      url: getFileUrl(f),
      name: f.originalname,
      size: f.size,
    })) : [];

    const product = await db.Product.create({
      vendorId: req.user.id,
      name,
      nameAr,
      description,
      descriptionAr,
      basePrice,
      minOrderQty: minOrderQty || 1,
      categoryId: categoryId || null,
      status: status || 'draft',
      specifications: specifications ? (typeof specifications === 'string' ? JSON.parse(specifications) : specifications) : {},
      images,
      documents,
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await db.Product.findOne({
      where: { id: req.params.id, vendorId: req.user.id },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { name, nameAr, description, descriptionAr, basePrice, minOrderQty, categoryId, status, specifications } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (nameAr !== undefined) updateData.nameAr = nameAr;
    if (description !== undefined) updateData.description = description;
    if (descriptionAr !== undefined) updateData.descriptionAr = descriptionAr;
    if (basePrice !== undefined) updateData.basePrice = basePrice;
    if (minOrderQty !== undefined) updateData.minOrderQty = minOrderQty;
    if (categoryId !== undefined) updateData.categoryId = categoryId || null;
    if (status !== undefined) updateData.status = status;
    if (specifications !== undefined) {
      updateData.specifications = typeof specifications === 'string' ? JSON.parse(specifications) : specifications;
    }

    if (req.files && req.files.length > 0) {
      const newImages = req.files.filter(f => !f.mimetype.includes('pdf')).map(f => getFileUrl(f));
      const newDocs = req.files.filter(f => f.mimetype.includes('pdf')).map(f => ({
        url: getFileUrl(f),
        name: f.originalname,
        size: f.size,
      }));
      if (newImages.length > 0) {
        updateData.images = [...(product.images || []), ...newImages];
      }
      if (newDocs.length > 0) {
        updateData.documents = [...(product.documents || []), ...newDocs];
      }
    }

    await product.update(updateData);

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await db.Product.findOne({
      where: { id: req.params.id, vendorId: req.user.id },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    // Delete associated bulk pricing tiers and variants
    const variantIds = (await db.ProductVariant.findAll({
      where: { productId: product.id },
      attributes: ['id'],
      raw: true,
    })).map(v => v.id);

    if (variantIds.length > 0) {
      await db.BulkPricingTier.destroy({ where: { variantId: { [Op.in]: variantIds } } });
    }
    await db.BulkPricingTier.destroy({ where: { productId: product.id } });
    await db.ProductVariant.destroy({ where: { productId: product.id } });
    await product.destroy();

    res.json({ success: true, message: 'Product deleted' });
  } catch (error) {
    next(error);
  }
};

const createVariant = async (req, res, next) => {
  try {
    const product = await db.Product.findOne({
      where: { id: req.params.id, vendorId: req.user.id },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { sku, attributes, price, stock, minOrderQty } = req.body;

    const existing = await db.ProductVariant.findOne({ where: { sku } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'SKU already exists' });
    }

    const images = req.files ? req.files.map(f => getFileUrl(f)) : [];

    const variant = await db.ProductVariant.create({
      productId: product.id,
      sku,
      attributes: attributes ? (typeof attributes === 'string' ? JSON.parse(attributes) : attributes) : {},
      price,
      stock: stock || 0,
      minOrderQty: minOrderQty || 1,
      images,
    });

    res.status(201).json({ success: true, data: variant });
  } catch (error) {
    next(error);
  }
};

const updateVariant = async (req, res, next) => {
  try {
    const variant = await db.ProductVariant.findByPk(req.params.id, {
      include: [{ model: db.Product, as: 'product', attributes: ['vendorId'] }],
    });

    if (!variant || variant.product.vendorId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    const { sku, attributes, price, stock, minOrderQty } = req.body;
    const updateData = {};

    if (sku !== undefined) updateData.sku = sku;
    if (attributes !== undefined) {
      updateData.attributes = typeof attributes === 'string' ? JSON.parse(attributes) : attributes;
    }
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;
    if (minOrderQty !== undefined) updateData.minOrderQty = minOrderQty;

    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(f => getFileUrl(f));
      updateData.images = [...(variant.images || []), ...newImages];
    }

    await variant.update(updateData);

    res.json({ success: true, data: variant });
  } catch (error) {
    next(error);
  }
};

const deleteVariant = async (req, res, next) => {
  try {
    const variant = await db.ProductVariant.findByPk(req.params.id, {
      include: [{ model: db.Product, as: 'product', attributes: ['vendorId'] }],
    });

    if (!variant || variant.product.vendorId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Variant not found' });
    }

    await db.BulkPricingTier.destroy({ where: { variantId: variant.id } });
    await variant.destroy();

    res.json({ success: true, message: 'Variant deleted' });
  } catch (error) {
    next(error);
  }
};

const setBulkPricing = async (req, res, next) => {
  try {
    const product = await db.Product.findOne({
      where: { id: req.params.id, vendorId: req.user.id },
    });

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    const { tiers } = req.body;

    // Delete existing product-level tiers
    await db.BulkPricingTier.destroy({ where: { productId: product.id, variantId: null } });

    // Create new tiers
    const newTiers = await db.BulkPricingTier.bulkCreate(
      tiers.map(t => ({
        productId: product.id,
        minQty: t.minQty,
        maxQty: t.maxQty || null,
        price: t.price,
      }))
    );

    res.json({ success: true, data: newTiers });
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const vendorId = req.user.id;

    // Products by status
    const productsByStatus = await db.Product.findAll({
      attributes: [
        'status',
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
      ],
      where: { vendorId },
      group: ['status'],
      raw: true,
    });

    // Products by category
    const productsByCategory = await db.Product.findAll({
      attributes: [
        [db.sequelize.fn('COUNT', db.sequelize.col('Product.id')), 'count'],
      ],
      where: { vendorId },
      include: [{ model: db.Category, as: 'category', attributes: ['id', 'name', 'nameAr'] }],
      group: ['category.id', 'category.name', 'category.name_ar'],
      raw: true,
      nest: true,
    });

    // Monthly product creation trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await db.Product.findAll({
      attributes: [
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'month'],
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count'],
      ],
      where: {
        vendorId,
        createdAt: { [Op.gte]: sixMonthsAgo },
      },
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at'))],
      order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'ASC']],
      raw: true,
    });

    // Sales revenue
    const salesRevenue = await db.Order.findAll({
      attributes: [
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'month'],
        [db.sequelize.fn('SUM', db.sequelize.col('total_amount')), 'revenue'],
      ],
      where: { vendorId, status: 'delivered', createdAt: { [Op.gte]: sixMonthsAgo } },
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at'))],
      order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('created_at')), 'ASC']],
      raw: true,
    });

    // Top products by order count
    const topProducts = await db.OrderItem.findAll({
      attributes: [
        'productId',
        [db.sequelize.fn('SUM', db.sequelize.col('OrderItem.quantity')), 'totalQty'],
        [db.sequelize.fn('SUM', db.sequelize.col('OrderItem.total_price')), 'totalRevenue'],
      ],
      include: [{
        model: db.Product,
        as: 'product',
        where: { vendorId },
        attributes: ['id', 'name', 'nameAr'],
      }],
      group: ['productId', 'product.id'],
      order: [[db.sequelize.fn('SUM', db.sequelize.col('OrderItem.total_price')), 'DESC']],
      limit: 10,
      raw: false,
    });

    // Quote conversion rate
    const [totalQuotes, acceptedQuotes] = await Promise.all([
      db.Quote.count({ where: { vendorId } }),
      db.Quote.count({ where: { vendorId, status: 'accepted' } }),
    ]);
    const quoteConversionRate = totalQuotes > 0 ? ((acceptedQuotes / totalQuotes) * 100).toFixed(1) : 0;

    res.json({
      success: true,
      data: { productsByStatus, productsByCategory, monthlyTrend, salesRevenue, topProducts, quoteConversionRate },
    });
  } catch (error) {
    next(error);
  }
};

const getInventory = async (req, res, next) => {
  try {
    const { lowStock, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const where = {};
    const productWhere = { vendorId: req.user.id };

    if (lowStock === 'true') {
      where.stock = { [Op.lt]: 10 };
    }

    if (search) {
      where[Op.or] = [
        { sku: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { rows, count } = await db.ProductVariant.findAndCountAll({
      where,
      include: [{
        model: db.Product,
        as: 'product',
        where: search
          ? { [Op.and]: [productWhere, { [Op.or]: [productWhere, { name: { [Op.iLike]: `%${search}%` } }] }] }
          : productWhere,
        attributes: ['id', 'name', 'nameAr', 'status'],
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['stock', 'ASC']],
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

const getCategories = async (req, res, next) => {
  try {
    const categories = await db.Category.findAll({
      attributes: ['id', 'name', 'nameAr'],
      order: [['name', 'ASC']],
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

const getQuotes = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { vendorId: req.user.id };

    if (status) where.status = status;

    const { rows, count } = await db.Quote.findAndCountAll({
      where,
      include: [
        {
          model: db.User,
          as: 'buyer',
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

const respondToQuote = async (req, res, next) => {
  try {
    const quote = await db.Quote.findOne({
      where: { id: req.params.id, vendorId: req.user.id, status: 'requested' },
      include: [{ model: db.QuoteItem, as: 'items' }],
    });

    if (!quote) {
      return res.status(404).json({ success: false, message: 'Quote not found or already responded' });
    }

    const { totalAmount, validUntil, items } = req.body;

    for (const item of items) {
      await db.QuoteItem.update(
        { unitPrice: item.unitPrice },
        { where: { id: item.quoteItemId, quoteId: quote.id } }
      );
    }

    await quote.update({ totalAmount, validUntil, status: 'responded' });

    await db.Notification.create({
      userId: quote.buyerId,
      type: 'quote_response',
      title: 'Quote Response Received',
      message: `A vendor has responded to your quote request.`,
    });

    const fullQuote = await db.Quote.findByPk(quote.id, {
      include: [
        {
          model: db.QuoteItem,
          as: 'items',
          include: [{ model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr'] }],
        },
        {
          model: db.User,
          as: 'buyer',
          attributes: ['id'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
    });

    res.json({ success: true, data: fullQuote });
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { vendorId: req.user.id };

    if (status) where.status = status;

    const { rows, count } = await db.Order.findAndCountAll({
      where,
      include: [
        {
          model: db.User,
          as: 'buyer',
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
      where: { id: req.params.id, vendorId: req.user.id },
      include: [
        {
          model: db.User,
          as: 'buyer',
          attributes: ['id', 'firstName', 'lastName'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
        {
          model: db.OrderItem,
          as: 'items',
          include: [
            { model: db.Product, as: 'product', attributes: ['id', 'name', 'nameAr', 'images'] },
            { model: db.ProductVariant, as: 'variant', attributes: ['id', 'sku', 'attributes'] },
          ],
        },
        { model: db.DeliveryAddress, as: 'deliveryAddress' },
        { model: db.Invoice, as: 'invoice' },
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

const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await db.Order.findOne({
      where: { id: req.params.id, vendorId: req.user.id },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const { status } = req.body;
    const validTransitions = {
      pending: ['confirmed', 'cancelled'],
      confirmed: ['processing', 'cancelled'],
      processing: ['shipped', 'cancelled'],
      shipped: ['delivered'],
      delivered: [],
      receipt_confirmed: [],
    };

    const allowed = validTransitions[order.status] || [];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: `Cannot transition from ${order.status} to ${status}` });
    }

    const updateData = { status };

    // Add shipping info when marking as shipped
    if (status === 'shipped') {
      const { trackingNumber, carrier } = req.body;
      if (trackingNumber) updateData.trackingNumber = trackingNumber;
      if (carrier) updateData.carrier = carrier;
      updateData.shippedDate = new Date();
    }

    await order.update(updateData);

    await db.Notification.create({
      userId: order.buyerId,
      type: 'order_status_update',
      title: 'Order Status Updated',
      message: `Your order ${order.poNumber} has been updated to: ${status}`,
    });

    // Auto-create commission when order is delivered
    if (status === 'delivered') {
      const commissionConfig = await db.SystemConfig.findOne({ where: { key: 'commission_rate' } });
      const commissionRate = commissionConfig ? parseFloat(commissionConfig.value) : 5;
      const commissionAmount = parseFloat(order.totalAmount) * (commissionRate / 100);
      await db.Commission.create({
        orderId: order.id,
        vendorId: order.vendorId,
        commissionRate,
        commissionAmount,
      });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};

const createInvoice = async (req, res, next) => {
  try {
    const order = await db.Order.findOne({
      where: { id: req.params.id, vendorId: req.user.id },
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const existing = await db.Invoice.findOne({ where: { orderId: order.id } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Invoice already exists for this order' });
    }

    const { dueDate, taxRate, deliveryDetails } = req.body;

    // Calculate tax if taxRate provided
    const subtotal = parseFloat(order.subtotal);
    const effectiveTaxRate = taxRate !== undefined ? parseFloat(taxRate) : 0;
    const taxAmount = subtotal * (effectiveTaxRate / 100);
    const totalAmount = subtotal + taxAmount;

    // Get addresses for invoice
    const [vendorProfile, deliveryAddress] = await Promise.all([
      db.BusinessProfile.findOne({ where: { userId: order.vendorId }, attributes: ['businessAddress'] }),
      db.DeliveryAddress.findByPk(order.deliveryAddressId),
    ]);

    const invoice = await db.Invoice.create({
      orderId: order.id,
      vendorId: order.vendorId,
      buyerId: order.buyerId,
      dueDate,
      subtotal,
      taxRate: effectiveTaxRate,
      taxAmount,
      totalAmount,
      deliveryDetails: deliveryDetails || {},
      vendorAddress: vendorProfile ? vendorProfile.businessAddress : null,
      buyerAddress: deliveryAddress ? `${deliveryAddress.address}, ${deliveryAddress.city}, ${deliveryAddress.country}` : null,
      status: 'draft',
    });

    await db.Notification.create({
      userId: order.buyerId,
      type: 'invoice_created',
      title: 'New Invoice',
      message: `Invoice ${invoice.invoiceNumber} has been created for order ${order.poNumber}.`,
    });

    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

const getInvoices = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { vendorId: req.user.id };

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
          as: 'buyer',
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

const updateInvoiceStatus = async (req, res, next) => {
  try {
    const invoice = await db.Invoice.findOne({
      where: { id: req.params.id, vendorId: req.user.id },
    });
    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }
    const { status } = req.body;
    await invoice.update({ status });
    res.json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
};

const getVendorCommissions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;
    const where = { vendorId: req.user.id };

    if (status) where.status = status;

    const { rows, count } = await db.Commission.findAndCountAll({
      where,
      include: [
        {
          model: db.Order,
          as: 'order',
          attributes: ['id', 'poNumber', 'totalAmount', 'status'],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    // Calculate totals
    const totalCommissions = await db.Commission.sum('commissionAmount', { where: { vendorId: req.user.id } });
    const pendingCommissions = await db.Commission.sum('commissionAmount', { where: { vendorId: req.user.id, status: 'pending' } });

    res.json({
      success: true,
      data: rows,
      summary: {
        totalCommissions: totalCommissions || 0,
        pendingCommissions: pendingCommissions || 0,
      },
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

const getTerms = async (req, res, next) => {
  try {
    let terms = await db.VendorTerms.findOne({ where: { vendorId: req.user.id } });

    if (!terms) {
      terms = await db.VendorTerms.create({ vendorId: req.user.id });
    }

    res.json({ success: true, data: terms });
  } catch (error) {
    next(error);
  }
};

const updateTerms = async (req, res, next) => {
  try {
    let terms = await db.VendorTerms.findOne({ where: { vendorId: req.user.id } });

    if (!terms) {
      terms = await db.VendorTerms.create({ vendorId: req.user.id });
    }

    const { paymentTerms, deliveryOptions, warrantyTerms, businessPolicies } = req.body;

    await terms.update({
      paymentTerms: paymentTerms !== undefined ? paymentTerms : terms.paymentTerms,
      deliveryOptions: deliveryOptions !== undefined ? deliveryOptions : terms.deliveryOptions,
      warrantyTerms: warrantyTerms !== undefined ? warrantyTerms : terms.warrantyTerms,
      businessPolicies: businessPolicies !== undefined ? businessPolicies : terms.businessPolicies,
    });

    res.json({ success: true, data: terms });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
