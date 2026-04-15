const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Dispute = sequelize.define('Dispute', {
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
    raisedBy: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'raised_by',
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('open', 'under_review', 'resolved', 'rejected'),
      defaultValue: 'open',
    },
    resolution: {
      type: DataTypes.TEXT,
    },
    resolvedBy: {
      type: DataTypes.UUID,
      field: 'resolved_by',
    },
    resolvedAt: {
      type: DataTypes.DATE,
      field: 'resolved_at',
    },
  }, {
    tableName: 'disputes',
    underscored: true,
    timestamps: true,
  });

  return Dispute;
};
