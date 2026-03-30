const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Category = sequelize.define('Category', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nameAr: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'name_ar',
    },
    parentId: {
      type: DataTypes.UUID,
      field: 'parent_id',
    },
    imageUrl: {
      type: DataTypes.STRING,
      field: 'image_url',
    },
  }, {
    tableName: 'categories',
    underscored: true,
    timestamps: true,
  });

  return Category;
};
