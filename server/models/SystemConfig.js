const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const SystemConfig = sequelize.define('SystemConfig', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    key: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    value: {
      type: DataTypes.TEXT,
    },
    description: {
      type: DataTypes.STRING,
    },
  }, {
    tableName: 'system_configs',
    underscored: true,
    timestamps: true,
  });

  return SystemConfig;
};
