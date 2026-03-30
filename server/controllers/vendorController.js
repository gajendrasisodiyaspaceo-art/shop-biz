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

    const images = req.files ? req.files.map(f => f.location || f.path) : [];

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
      const newImages = req.files.map(f => f.location || f.path);
      updateData.images = [...(product.images || []), ...newImages];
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

    const images = req.files ? req.files.map(f => f.location || f.path) : [];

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
      const newImages = req.files.map(f => f.location || f.path);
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

    res.json({
      success: true,
      data: { productsByStatus, productsByCategory, monthlyTrend },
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
};
