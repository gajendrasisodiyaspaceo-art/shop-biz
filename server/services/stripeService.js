const Stripe = require('stripe');

let _stripe;
const getStripe = () => {
  if (!_stripe) {
    if (!process.env.STRIPE_SECRET_KEY) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }
    _stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return _stripe;
};

const createCheckoutSession = async ({ orderId, amount, currency = 'sar', customerEmail, successUrl, cancelUrl, metadata = {} }) => {
  const session = await getStripe().checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    line_items: [{
      price_data: {
        currency,
        product_data: { name: `Order ${orderId}` },
        unit_amount: Math.round(amount * 100),
      },
      quantity: 1,
    }],
    customer_email: customerEmail,
    success_url: successUrl,
    cancel_url: cancelUrl,
    metadata: { orderId, ...metadata },
  });
  return session;
};

const capturePayment = async (paymentIntentId) => {
  return getStripe().paymentIntents.capture(paymentIntentId);
};

const createRefund = async (paymentIntentId, amount) => {
  return getStripe().refunds.create({
    payment_intent: paymentIntentId,
    amount: amount ? Math.round(amount * 100) : undefined,
  });
};

const constructWebhookEvent = (payload, signature) => {
  return getStripe().webhooks.constructEvent(payload, signature, process.env.STRIPE_WEBHOOK_SECRET);
};

module.exports = { createCheckoutSession, capturePayment, createRefund, constructWebhookEvent };
