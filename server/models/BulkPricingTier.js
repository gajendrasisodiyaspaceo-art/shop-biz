const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BulkPricingTier = sequelize.define('BulkPricingTier', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    productId: {
      type: DataTypes.UUID,
      field: 'product_id',
    },
    variantId: {
      type: DataTypes.UUID,
      field: 'variant_id',
    },
    minQty: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'min_qty',
    },
    maxQty: {
      type: DataTypes.INTEGER,
      field: 'max_qty',
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
  }, {
    tableName: 'bulk_pricing_tiers',
    underscored: true,
    timestamps: false,
  });

  return BulkPricingTier;
};
