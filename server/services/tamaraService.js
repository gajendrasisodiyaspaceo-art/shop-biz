const axios = require('axios');

const tamaraApi = axios.create({
  baseURL: process.env.TAMARA_API_URL || 'https://api-sandbox.tamara.co',
  headers: {
    Authorization: `Bearer ${process.env.TAMARA_API_TOKEN}`,
    'Content-Type': 'application/json',
  },
});

const createOrder = async ({ orderId, amount, currency = 'SAR', items, buyer, shippingAddress }) => {
  const { data } = await tamaraApi.post('/checkout', {
    order_reference_id: orderId,
    total_amount: { amount, currency },
    shipping_amount: { amount: 0, currency },
    tax_amount: { amount: 0, currency },
    items: items.map(item => ({
      reference_id: item.id,
      name: item.name,
      quantity: item.quantity,
      unit_price: { amount: item.unitPrice, currency },
      total_amount: { amount: item.totalPrice, currency },
    })),
    consumer: {
      first_name: buyer.firstName,
      last_name: buyer.lastName,
      email: buyer.email,
      phone_number: buyer.phone || '0000000000',
    },
    shipping_address: {
      first_name: buyer.firstName,
      last_name: buyer.lastName,
      line1: shippingAddress.address,
      city: shippingAddress.city,
      country_code: 'SA',
    },
    merchant_url: {
      success: `${process.env.CLIENT_URL || 'http://localhost:3000'}/buyer/payment-success`,
      failure: `${process.env.CLIENT_URL || 'http://localhost:3000'}/buyer/payment-failure`,
      cancel: `${process.env.CLIENT_URL || 'http://localhost:3000'}/buyer/payment-failure`,
      notification: `${process.env.SERVER_URL || 'http://localhost:5001'}/api/payments/webhook/tamara`,
    },
  });
  return data;
};

const capturePayment = async (tamaraOrderId, amount, currency = 'SAR') => {
  const { data } = await tamaraApi.post(`/payments/capture`, {
    order_id: tamaraOrderId,
    total_amount: { amount, currency },
  });
  return data;
};

const refund = async (tamaraOrderId, amount, currency = 'SAR') => {
  const { data } = await tamaraApi.post(`/payments/refund`, {
    order_id: tamaraOrderId,
    total_amount: { amount, currency },
  });
  return data;
};

const verifyWebhook = (req) => {
  const token = req.headers['x-tamara-notification-token'];
  return token === process.env.TAMARA_NOTIFICATION_TOKEN;
};

module.exports = { createOrder, capturePayment, refund, verifyWebhook };
