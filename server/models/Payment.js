const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Payment = sequelize.define('Payment', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'order_id',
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
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING,
      defaultValue: 'SAR',
    },
    paymentMethod: {
      type: DataTypes.ENUM('stripe_card', 'stripe_bank_transfer', 'tamara_installments'),
      allowNull: false,
      field: 'payment_method',
    },
    status: {
      type: DataTypes.ENUM('pending', 'processing', 'completed', 'failed', 'refunded'),
      defaultValue: 'pending',
    },
    stripePaymentIntentId: {
      type: DataTypes.STRING,
      field: 'stripe_payment_intent_id',
    },
    tamaraOrderId: {
      type: DataTypes.STRING,
      field: 'tamara_order_id',
    },
    metadata: {
      type: DataTypes.JSON,
      defaultValue: {},
    },
    paidAt: {
      type: DataTypes.DATE,
      field: 'paid_at',
    },
  }, {
    tableName: 'payments',
    underscored: true,
    timestamps: true,
  });

  return Payment;
};
