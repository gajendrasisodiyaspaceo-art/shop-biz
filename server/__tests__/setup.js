// Env vars are loaded by __tests__/env.js via jest setupFiles config
const db = require('../models');

beforeAll(async () => {
  try {
    await db.sequelize.authenticate();
    await db.sequelize.sync({ force: true });
  } catch (error) {
    console.error('Test DB setup failed:', error.message);
    process.exit(1);
  }
});

afterAll(async () => {
  await db.sequelize.close();
});
