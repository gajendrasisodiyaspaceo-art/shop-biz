const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PlatformContent = sequelize.define('PlatformContent', {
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
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    titleAr: {
      type: DataTypes.STRING,
      field: 'title_ar',
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    contentAr: {
      type: DataTypes.TEXT,
      field: 'content_ar',
    },
    type: {
      type: DataTypes.ENUM('page', 'policy', 'faq'),
      defaultValue: 'page',
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      field: 'is_published',
    },
  }, {
    tableName: 'platform_contents',
    underscored: true,
    timestamps: true,
  });

  return PlatformContent;
};
