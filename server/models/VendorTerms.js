const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const VendorTerms = sequelize.define('VendorTerms', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    vendorId: {
      type: DataTypes.UUID,
      allowNull: false,
      unique: true,
      field: 'vendor_id',
    },
    paymentTerms: {
      type: DataTypes.JSON,
      defaultValue: [],
      field: 'payment_terms',
    },
    deliveryOptions: {
      type: DataTypes.JSON,
      defaultValue: [],
      field: 'delivery_options',
    },
    warrantyTerms: {
      type: DataTypes.TEXT,
      field: 'warranty_terms',
    },
    businessPolicies: {
      type: DataTypes.TEXT,
      field: 'business_policies',
    },
  }, {
    tableName: 'vendor_terms',
    underscored: true,
    timestamps: true,
  });

  return VendorTerms;
};
