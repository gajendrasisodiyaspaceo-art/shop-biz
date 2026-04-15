const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Product = sequelize.define('Product', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    vendorId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'vendor_id',
    },
    categoryId: {
      type: DataTypes.UUID,
      field: 'category_id',
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nameAr: {
      type: DataTypes.STRING,
      field: 'name_ar',
    },
    description: {
      type: DataTypes.TEXT,
    },
    descriptionAr: {
      type: DataTypes.TEXT,
      field: 'description_ar',
    },
    basePrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      field: 'base_price',
    },
    minOrderQty: {
      type: DataTypes.INTEGER,
      defaultValue: 1,
      field: 'min_order_qty',
    },
    status: {
      type: DataTypes.ENUM('draft', 'active', 'inactive'),
      defaultValue: 'draft',
    },
    specifications: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    images: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
    documents: {
      type: DataTypes.JSON,
      defaultValue: [],
    },
  }, {
    tableName: 'products',
    underscored: true,
    timestamps: true,
  });

  return Product;
};
