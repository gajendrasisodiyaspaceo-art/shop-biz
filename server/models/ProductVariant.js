const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProductVariant = sequelize.define('ProductVariant', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'product_id',
    },
    sku: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    attributes: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    stock: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    minOrderQty: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      field: 'min_order_qty',
    },
    images: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
  }, {
    tableName: 'product_variants',
    underscored: true,
    timestamps: true,
  });

  return ProductVariant;
};
