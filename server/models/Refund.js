const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Refund = sequelize.define('Refund', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    paymentId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'payment_id',
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'order_id',
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    reason: {
      type: DataTypes.TEXT,
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'processed', 'rejected'),
      defaultValue: 'pending',
    },
    stripeRefundId: {
      type: DataTypes.STRING,
      field: 'stripe_refund_id',
    },
    processedAt: {
      type: DataTypes.DATE,
      field: 'processed_at',
    },
  }, {
    tableName: 'refunds',
    underscored: true,
    timestamps: true,
  });

  return Refund;
};
