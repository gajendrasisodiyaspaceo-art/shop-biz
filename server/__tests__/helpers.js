const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const db = require('../models');

const createTestUser = async (overrides = {}) => {
  const defaults = {
    id: uuidv4(),
    firstName: 'Test',
    lastName: 'User',
    email: `test-${Date.now()}@example.com`,
    password: await bcrypt.hash('password123', 10),
    role: 'buyer',
    status: 'approved',
  };
  return db.User.create({ ...defaults, ...overrides });
};

const createTestBusinessProfile = async (userId, overrides = {}) => {
  const defaults = {
    userId,
    companyName: 'Test Company',
    industry: 'Technology',
    businessAddress: '123 Test St',
    contactPhone: '+1234567890',
    verificationStatus: 'verified',
  };
  return db.BusinessProfile.create({ ...defaults, ...overrides });
};

const createTestProduct = async (vendorId, overrides = {}) => {
  const defaults = {
    vendorId,
    name: 'Test Product',
    basePrice: 99.99,
    status: 'active',
  };
  return db.Product.create({ ...defaults, ...overrides });
};

const getAuthToken = async (user) => {
  const jwt = require('jsonwebtoken');
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

module.exports = { createTestUser, createTestBusinessProfile, createTestProduct, getAuthToken };
