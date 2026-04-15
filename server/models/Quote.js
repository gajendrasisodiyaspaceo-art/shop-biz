const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Quote = sequelize.define('Quote', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    buyerId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'buyer_id',
    },
    vendorId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'vendor_id',
    },
    status: {
      type: DataTypes.ENUM('requested', 'responded', 'accepted', 'rejected', 'expired'),
      defaultValue: 'requested',
    },
    notes: {
      type: DataTypes.TEXT,
    },
    totalAmount: {
      type: DataTypes.DECIMAL(10, 2),
      field: 'total_amount',
    },
    validUntil: {
      type: DataTypes.DATE,
      field: 'valid_until',
    },
  }, {
    tableName: 'quotes',
    underscored: true,
    timestamps: true,
  });

  return Quote;
};
