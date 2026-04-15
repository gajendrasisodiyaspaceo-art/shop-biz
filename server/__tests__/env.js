require('dotenv').config({ path: '../.env' });

// Override DB for testing
process.env.DB_NAME = (process.env.DB_NAME || 'b2b_ecommerce') + '_test';
