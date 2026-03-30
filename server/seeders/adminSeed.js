require('dotenv').config({ path: '../../.env' });
const bcrypt = require('bcryptjs');
const db = require('../models');

const seedAdmin = async () => {
  try {
    await db.sequelize.sync();

    const existingAdmin = await db.User.findOne({ where: { role: 'admin' } });
    if (existingAdmin) {
      console.log('Admin user already exists');
      process.exit(0);
    }

    const hashedPassword = await bcrypt.hash('Admin@123', 12);

    await db.User.create({
      firstName: 'Platform',
      lastName: 'Admin',
      email: 'admin@b2b-ecommerce.com',
      password: hashedPassword,
      role: 'admin',
      status: 'approved',
      language: 'en',
    });

    console.log('Admin user created successfully');
    console.log('Email: admin@b2b-ecommerce.com');
    console.log('Password: Admin@123');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
