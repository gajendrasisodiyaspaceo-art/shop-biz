require('./setup');
const request = require('supertest');
const app = require('../app');
const db = require('../models');
const { createTestUser, getAuthToken } = require('./helpers');

describe('Auth Endpoints', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new buyer', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          firstName: 'John',
          lastName: 'Doe',
          email: `buyer-${Date.now()}@test.com`,
          password: 'password123',
          role: 'buyer',
          companyName: 'Test Co',
          industry: 'Tech',
          businessAddress: '123 Main St',
          contactPhone: '+1234567890',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user).toBeDefined();
      expect(res.body.data.user.role).toBe('buyer');
    });

    it('should reject duplicate email', async () => {
      const email = `dup-${Date.now()}@test.com`;
      await createTestUser({ email });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          firstName: 'Jane',
          lastName: 'Doe',
          email,
          password: 'password123',
          role: 'buyer',
          companyName: 'Test Co',
          industry: 'Tech',
          businessAddress: '123 Main St',
          contactPhone: '+1234567890',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const bcrypt = require('bcryptjs');
      const email = `login-${Date.now()}@test.com`;
      await createTestUser({
        email,
        password: await bcrypt.hash('password123', 10),
        status: 'approved',
      });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email, password: 'password123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('should reject invalid password', async () => {
      const email = `fail-${Date.now()}@test.com`;
      await createTestUser({ email });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email, password: 'wrongpassword' });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user when authenticated', async () => {
      const user = await createTestUser();
      const token = await getAuthToken(user);

      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(user.id);
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(401);
    });
  });
});
