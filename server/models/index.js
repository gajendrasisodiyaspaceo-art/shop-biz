const { Sequelize } = require('sequelize');
const config = require('../config/database');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
  }
);

const db = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Load models
db.User = require('./User')(sequelize);
db.BusinessProfile = require('./BusinessProfile')(sequelize);
db.Category = require('./Category')(sequelize);
db.Notification = require('./Notification')(sequelize);
db.Product = require('./Product')(sequelize);
db.ProductVariant = require('./ProductVariant')(sequelize);
db.BulkPricingTier = require('./BulkPricingTier')(sequelize);

// Associations
db.User.hasOne(db.BusinessProfile, { foreignKey: 'userId', as: 'businessProfile' });
db.BusinessProfile.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

db.User.hasMany(db.Notification, { foreignKey: 'userId', as: 'notifications' });
db.Notification.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

db.Category.hasMany(db.Category, { foreignKey: 'parentId', as: 'children' });
db.Category.belongsTo(db.Category, { foreignKey: 'parentId', as: 'parent' });

db.User.hasMany(db.Product, { foreignKey: 'vendorId', as: 'products' });
db.Product.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

db.Category.hasMany(db.Product, { foreignKey: 'categoryId', as: 'products' });
db.Product.belongsTo(db.Category, { foreignKey: 'categoryId', as: 'category' });

db.Product.hasMany(db.ProductVariant, { foreignKey: 'productId', as: 'variants' });
db.ProductVariant.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });

db.Product.hasMany(db.BulkPricingTier, { foreignKey: 'productId', as: 'bulkPricingTiers' });
db.BulkPricingTier.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });

db.ProductVariant.hasMany(db.BulkPricingTier, { foreignKey: 'variantId', as: 'bulkPricingTiers' });
db.BulkPricingTier.belongsTo(db.ProductVariant, { foreignKey: 'variantId', as: 'variant' });

module.exports = db;
