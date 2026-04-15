require('./setup');
const request = require('supertest');
const app = require('../app');
const db = require('../models');
const { createTestUser, createTestBusinessProfile, createTestProduct, getAuthToken } = require('./helpers');

describe('Order Endpoints', () => {
  let buyer, vendor, buyerToken, vendorToken, product, address;

  beforeAll(async () => {
    buyer = await createTestUser({ role: 'buyer' });
    await createTestBusinessProfile(buyer.id);
    buyerToken = await getAuthToken(buyer);

    vendor = await createTestUser({ role: 'vendor' });
    await createTestBusinessProfile(vendor.id);
    vendorToken = await getAuthToken(vendor);

    product = await createTestProduct(vendor.id);

    address = await db.DeliveryAddress.create({
      userId: buyer.id,
      label: 'Office',
      address: '123 Test St',
      city: 'Riyadh',
      country: 'SA',
      isDefault: true,
    });
  });

  describe('POST /api/buyer/orders', () => {
    it('should create an order', async () => {
      const res = await request(app)
        .post('/api/buyer/orders')
        .set('Authorization', `Bearer ${buyerToken}`)
        .send({
          vendorId: vendor.id,
          deliveryAddressId: address.id,
          items: [{
            productId: product.id,
            quantity: 5,
            unitPrice: 99.99,
          }],
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.poNumber).toBeDefined();
      expect(res.body.data.status).toBe('pending');
    });

    it('should reject order without auth', async () => {
      const res = await request(app)
        .post('/api/buyer/orders')
        .send({ vendorId: vendor.id });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/buyer/orders', () => {
    it('should list buyer orders', async () => {
      const res = await request(app)
        .get('/api/buyer/orders')
        .set('Authorization', `Bearer ${buyerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('PUT /api/vendor/orders/:id/status', () => {
    it('should update order status', async () => {
      // Create an order first
      const orderRes = await request(app)
        .post('/api/buyer/orders')
        .set('Authorization', `Bearer ${buyerToken}`)
        .send({
          vendorId: vendor.id,
          deliveryAddressId: address.id,
          items: [{ productId: product.id, quantity: 2, unitPrice: 50.00 }],
        });

      const orderId = orderRes.body.data.id;

      const res = await request(app)
        .put(`/api/vendor/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${vendorToken}`)
        .send({ status: 'confirmed' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('confirmed');
    });
  });

  describe('Authorization', () => {
    it('should prevent vendor from accessing buyer routes', async () => {
      const res = await request(app)
        .get('/api/buyer/orders')
        .set('Authorization', `Bearer ${vendorToken}`);

      expect(res.status).toBe(403);
    });

    it('should prevent buyer from accessing vendor routes', async () => {
      const res = await request(app)
        .get('/api/vendor/orders')
        .set('Authorization', `Bearer ${buyerToken}`);

      expect(res.status).toBe(403);
    });
  });
});
