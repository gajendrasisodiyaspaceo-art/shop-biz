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
db.DeliveryAddress = require('./DeliveryAddress')(sequelize);
db.Quote = require('./Quote')(sequelize);
db.QuoteItem = require('./QuoteItem')(sequelize);
db.Order = require('./Order')(sequelize);
db.OrderItem = require('./OrderItem')(sequelize);
db.Invoice = require('./Invoice')(sequelize);
db.Commission = require('./Commission')(sequelize);
db.Message = require('./Message')(sequelize);
db.SystemConfig = require('./SystemConfig')(sequelize);
db.Payment = require('./Payment')(sequelize);
db.Refund = require('./Refund')(sequelize);
db.Dispute = require('./Dispute')(sequelize);
db.Review = require('./Review')(sequelize);
db.VendorTerms = require('./VendorTerms')(sequelize);
db.PlatformContent = require('./PlatformContent')(sequelize);
db.AuditLog = require('./AuditLog')(sequelize);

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

// DeliveryAddress
db.User.hasMany(db.DeliveryAddress, { foreignKey: 'userId', as: 'deliveryAddresses' });
db.DeliveryAddress.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

// Quote
db.User.hasMany(db.Quote, { foreignKey: 'buyerId', as: 'buyerQuotes' });
db.Quote.belongsTo(db.User, { foreignKey: 'buyerId', as: 'buyer' });
db.User.hasMany(db.Quote, { foreignKey: 'vendorId', as: 'vendorQuotes' });
db.Quote.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

db.Quote.hasMany(db.QuoteItem, { foreignKey: 'quoteId', as: 'items' });
db.QuoteItem.belongsTo(db.Quote, { foreignKey: 'quoteId', as: 'quote' });

db.QuoteItem.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.QuoteItem.belongsTo(db.ProductVariant, { foreignKey: 'variantId', as: 'variant' });

// Order
db.User.hasMany(db.Order, { foreignKey: 'buyerId', as: 'buyerOrders' });
db.Order.belongsTo(db.User, { foreignKey: 'buyerId', as: 'buyer' });
db.User.hasMany(db.Order, { foreignKey: 'vendorId', as: 'vendorOrders' });
db.Order.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

db.Order.belongsTo(db.Quote, { foreignKey: 'quoteId', as: 'quote' });
db.Order.belongsTo(db.DeliveryAddress, { foreignKey: 'deliveryAddressId', as: 'deliveryAddress' });

db.Order.hasMany(db.OrderItem, { foreignKey: 'orderId', as: 'items' });
db.OrderItem.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });

db.OrderItem.belongsTo(db.Product, { foreignKey: 'productId', as: 'product' });
db.OrderItem.belongsTo(db.ProductVariant, { foreignKey: 'variantId', as: 'variant' });

// Invoice
db.Order.hasOne(db.Invoice, { foreignKey: 'orderId', as: 'invoice' });
db.Invoice.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });
db.User.hasMany(db.Invoice, { foreignKey: 'vendorId', as: 'vendorInvoices' });
db.Invoice.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });
db.User.hasMany(db.Invoice, { foreignKey: 'buyerId', as: 'buyerInvoices' });
db.Invoice.belongsTo(db.User, { foreignKey: 'buyerId', as: 'buyer' });

// Commission
db.Order.hasOne(db.Commission, { foreignKey: 'orderId', as: 'commission' });
db.Commission.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });
db.User.hasMany(db.Commission, { foreignKey: 'vendorId', as: 'commissions' });
db.Commission.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

// Message
db.User.hasMany(db.Message, { foreignKey: 'senderId', as: 'sentMessages' });
db.Message.belongsTo(db.User, { foreignKey: 'senderId', as: 'sender' });
db.User.hasMany(db.Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
db.Message.belongsTo(db.User, { foreignKey: 'receiverId', as: 'receiver' });
db.Order.hasMany(db.Message, { foreignKey: 'orderId', as: 'messages' });
db.Message.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });

// Payment
db.Order.hasMany(db.Payment, { foreignKey: 'orderId', as: 'payments' });
db.Payment.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });
db.User.hasMany(db.Payment, { foreignKey: 'buyerId', as: 'buyerPayments' });
db.Payment.belongsTo(db.User, { foreignKey: 'buyerId', as: 'buyer' });
db.User.hasMany(db.Payment, { foreignKey: 'vendorId', as: 'vendorPayments' });
db.Payment.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

// Refund
db.Payment.hasMany(db.Refund, { foreignKey: 'paymentId', as: 'refunds' });
db.Refund.belongsTo(db.Payment, { foreignKey: 'paymentId', as: 'payment' });
db.Order.hasMany(db.Refund, { foreignKey: 'orderId', as: 'refunds' });
db.Refund.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });

// Dispute
db.Order.hasMany(db.Dispute, { foreignKey: 'orderId', as: 'disputes' });
db.Dispute.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });
db.User.hasMany(db.Dispute, { foreignKey: 'raisedBy', as: 'raisedDisputes' });
db.Dispute.belongsTo(db.User, { foreignKey: 'raisedBy', as: 'raisedByUser' });

// Review
db.Order.hasOne(db.Review, { foreignKey: 'orderId', as: 'review' });
db.Review.belongsTo(db.Order, { foreignKey: 'orderId', as: 'order' });
db.User.hasMany(db.Review, { foreignKey: 'buyerId', as: 'buyerReviews' });
db.Review.belongsTo(db.User, { foreignKey: 'buyerId', as: 'buyer' });
db.User.hasMany(db.Review, { foreignKey: 'vendorId', as: 'vendorReviews' });
db.Review.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

// VendorTerms
db.User.hasOne(db.VendorTerms, { foreignKey: 'vendorId', as: 'vendorTerms' });
db.VendorTerms.belongsTo(db.User, { foreignKey: 'vendorId', as: 'vendor' });

// AuditLog
db.User.hasMany(db.AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
db.AuditLog.belongsTo(db.User, { foreignKey: 'userId', as: 'user' });

module.exports = db;
