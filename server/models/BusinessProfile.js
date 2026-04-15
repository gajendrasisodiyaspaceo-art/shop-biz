const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const BusinessProfile = sequelize.define('BusinessProfile', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
    },
    companyName: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'company_name',
    },
    companyNameAr: {
      type: DataTypes.STRING,
      field: 'company_name_ar',
    },
    industry: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    businessAddress: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'business_address',
    },
    contactPhone: {
      type: DataTypes.STRING,
      allowNull: false,
      field: 'contact_phone',
    },
    businessLicenseUrl: {
      type: DataTypes.STRING,
      field: 'business_license_url',
    },
    certificatesUrls: {
      type: DataTypes.JSON,
      defaultValue: [],
      field: 'certificates_urls',
    },
    verificationStatus: {
      type: DataTypes.ENUM('pending', 'verified', 'rejected'),
      defaultValue: 'pending',
      field: 'verification_status',
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      field: 'rejection_reason',
    },
    preferredPaymentTerms: {
      type: DataTypes.STRING,
      field: 'preferred_payment_terms',
    },
  }, {
    tableName: 'business_profiles',
    underscored: true,
    timestamps: true,
  });

  return BusinessProfile;
};
