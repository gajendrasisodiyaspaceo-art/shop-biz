const { Op } = require('sequelize');
const db = require('../models');

const getProducts = async (req, res, next) => {
  try {
    const { categoryId, search, minPrice, maxPrice, vendorId, page = 1, limit = 12 } = req.query;
    const offset = (page - 1) * limit;
    const where = { status: 'active' };

    if (categoryId) where.categoryId = categoryId;
    if (vendorId) where.vendorId = vendorId;
    if (search) {
      where[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { nameAr: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (minPrice) where.basePrice = { ...where.basePrice, [Op.gte]: parseFloat(minPrice) };
    if (maxPrice) where.basePrice = { ...where.basePrice, [Op.lte]: parseFloat(maxPrice) };
    if (req.query.minOrderQty) where.minOrderQty = { [Op.lte]: parseInt(req.query.minOrderQty) };

    // Sorting
    let order = [['createdAt', 'DESC']];
    if (req.query.sortBy === 'price_asc') order = [['basePrice', 'ASC']];
    else if (req.query.sortBy === 'price_desc') order = [['basePrice', 'DESC']];
    else if (req.query.sortBy === 'name') order = [['name', 'ASC']];

    const { rows, count } = await db.Product.findAndCountAll({
      where,
      include: [
        { model: db.Category, as: 'category', attributes: ['id', 'name', 'nameAr'] },
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{
            model: db.BusinessProfile,
            as: 'businessProfile',
            attributes: ['companyName', 'companyNameAr'],
          }],
        },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order,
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

const getProduct = async (req, res, next) => {
  try {
    const product = await db.Product.findOne({
      where: { id: req.params.id, status: 'active' },
      include: [
        { model: db.Category, as: 'category', attributes: ['id', 'name', 'nameAr'] },
        {
          model: db.ProductVariant,
          as: 'variants',
          include: [{ model: db.BulkPricingTier, as: 'bulkPricingTiers' }],
        },
        { model: db.BulkPricingTier, as: 'bulkPricingTiers' },
        {
          model: db.User,
          as: 'vendor',
          attributes: ['id'],
          include: [{
            model: db.BusinessProfile,
            as: 'businessProfile',
            attributes: ['companyName', 'companyNameAr', 'industry'],
          }],
        },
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

const getCategories = async (req, res, next) => {
  try {
    const categories = await db.Category.findAll({
      where: { parentId: null },
      include: [{ model: db.Category, as: 'children' }],
      order: [['name', 'ASC']],
    });

    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

const getVendorProfile = async (req, res, next) => {
  try {
    const vendor = await db.User.findOne({
      where: { id: req.params.id, role: 'vendor', status: 'approved' },
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [{
        model: db.BusinessProfile,
        as: 'businessProfile',
      }],
    });

    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found' });
    }

    const [activeProductCount, avgRating, reviewCount] = await Promise.all([
      db.Product.count({ where: { vendorId: vendor.id, status: 'active' } }),
      db.Review.findOne({
        attributes: [[db.sequelize.fn('AVG', db.sequelize.col('rating')), 'avgRating']],
        where: { vendorId: vendor.id },
        raw: true,
      }),
      db.Review.count({ where: { vendorId: vendor.id } }),
    ]);

    res.json({
      success: true,
      data: {
        ...vendor.toJSON(),
        activeProductCount,
        avgRating: avgRating?.avgRating ? parseFloat(parseFloat(avgRating.avgRating).toFixed(1)) : null,
        reviewCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getVendorReviews = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { rows, count } = await db.Review.findAndCountAll({
      where: { vendorId: req.params.id },
      include: [{
        model: db.User,
        as: 'buyer',
        attributes: ['id'],
        include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
      }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    // Get average
    const avgRating = await db.Review.findOne({
      attributes: [[db.sequelize.fn('AVG', db.sequelize.col('rating')), 'avgRating']],
      where: { vendorId: req.params.id },
      raw: true,
    });

    res.json({
      success: true,
      data: rows,
      avgRating: avgRating?.avgRating ? parseFloat(parseFloat(avgRating.avgRating).toFixed(1)) : null,
      totalReviews: count,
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

const getPublicContent = async (req, res, next) => {
  try {
    const content = await db.PlatformContent.findOne({
      where: { key: req.params.key, isPublished: true },
    });

    if (!content) {
      return res.status(404).json({ success: false, message: 'Content not found' });
    }

    res.json({ success: true, data: content });
  } catch (error) {
    next(error);
  }
};

const getPublicContentList = async (req, res, next) => {
  try {
    const { type } = req.query;
    const where = { isPublished: true };
    if (type) where.type = type;

    const contents = await db.PlatformContent.findAll({
      where,
      attributes: ['id', 'key', 'title', 'titleAr', 'type'],
      order: [['title', 'ASC']],
    });

    res.json({ success: true, data: contents });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProduct,
  getCategories,
  getVendorProfile,
  getVendorReviews,
  getPublicContent,
  getPublicContentList,
};
