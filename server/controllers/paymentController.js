const { Op } = require('sequelize');
const db = require('../models');
const stripeService = require('../services/stripeService');
const tamaraService = require('../services/tamaraService');

const initiatePayment = async (req, res, next) => {
  try {
    const { orderId, paymentMethod } = req.body;

    const order = await db.Order.findOne({
      where: { id: orderId, buyerId: req.user.id },
      include: [
        { model: db.OrderItem, as: 'items', include: [{ model: db.Product, as: 'product', attributes: ['id', 'name'] }] },
        { model: db.DeliveryAddress, as: 'deliveryAddress' },
      ],
    });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const existingPayment = await db.Payment.findOne({
      where: { orderId, status: 'completed' },
    });

    if (existingPayment) {
      return res.status(400).json({ success: false, message: 'Payment already completed for this order' });
    }

    const buyer = await db.User.findByPk(req.user.id, {
      include: [{ model: db.BusinessProfile, as: 'businessProfile' }],
    });

    let checkoutUrl;
    let paymentRecord;

    if (paymentMethod === 'stripe_card' || paymentMethod === 'stripe_bank_transfer') {
      if (!process.env.STRIPE_SECRET_KEY) {
        return res.status(503).json({ success: false, message: 'Stripe payment is not configured. Please contact the administrator.' });
      }
      const session = await stripeService.createCheckoutSession({
        orderId: order.id,
        amount: parseFloat(order.totalAmount),
        currency: 'sar',
        customerEmail: buyer.email,
        successUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/buyer/payment-success?orderId=${order.id}`,
        cancelUrl: `${process.env.CLIENT_URL || 'http://localhost:3000'}/buyer/payment-failure?orderId=${order.id}`,
        metadata: { orderId: order.id },
      });

      paymentRecord = await db.Payment.create({
        orderId: order.id,
        buyerId: req.user.id,
        vendorId: order.vendorId,
        amount: order.totalAmount,
        currency: 'SAR',
        paymentMethod,
        status: 'pending',
        stripePaymentIntentId: session.payment_intent || session.id,
        metadata: { sessionId: session.id },
      });

      checkoutUrl = session.url;
    } else if (paymentMethod === 'tamara_installments') {
      if (!process.env.TAMARA_API_TOKEN) {
        return res.status(503).json({ success: false, message: 'Tamara payment is not configured. Please contact the administrator.' });
      }
      const tamaraOrder = await tamaraService.createOrder({
        orderId: order.id,
        amount: parseFloat(order.totalAmount),
        currency: 'SAR',
        items: order.items.map(item => ({
          id: item.productId,
          name: item.product?.name || 'Product',
          quantity: item.quantity,
          unitPrice: parseFloat(item.unitPrice),
          totalPrice: parseFloat(item.totalPrice),
        })),
        buyer: {
          firstName: buyer.firstName,
          lastName: buyer.lastName,
          email: buyer.email,
          phone: buyer.businessProfile?.contactPhone,
        },
        shippingAddress: {
          address: order.deliveryAddress?.address || '',
          city: order.deliveryAddress?.city || '',
        },
      });

      paymentRecord = await db.Payment.create({
        orderId: order.id,
        buyerId: req.user.id,
        vendorId: order.vendorId,
        amount: order.totalAmount,
        currency: 'SAR',
        paymentMethod,
        status: 'pending',
        tamaraOrderId: tamaraOrder.order_id,
        metadata: { tamaraCheckoutId: tamaraOrder.checkout_id },
      });

      checkoutUrl = tamaraOrder.checkout_url;
    } else {
      return res.status(400).json({ success: false, message: 'Unsupported payment method' });
    }

    res.json({ success: true, data: { paymentId: paymentRecord.id, checkoutUrl } });
  } catch (error) {
    next(error);
  }
};

const handleStripeWebhook = async (req, res) => {
  try {
    const signature = req.headers['stripe-signature'];
    const event = stripeService.constructWebhookEvent(req.body, signature);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const orderId = session.metadata?.orderId;

      if (orderId) {
        const payment = await db.Payment.findOne({ where: { orderId, status: 'pending' } });
        if (payment) {
          await payment.update({
            status: 'completed',
            stripePaymentIntentId: session.payment_intent || payment.stripePaymentIntentId,
            paidAt: new Date(),
          });

          // Update invoice if exists
          await db.Invoice.update(
            { status: 'paid' },
            { where: { orderId, status: { [Op.ne]: 'paid' } } }
          );

          // Notify buyer
          await db.Notification.create({
            userId: payment.buyerId,
            type: 'payment_completed',
            title: 'Payment Successful',
            message: `Your payment for order has been processed successfully.`,
          });

          // Auto-collect commission when payment is confirmed
          await db.Commission.update(
            { status: 'collected' },
            { where: { orderId: payment.orderId, status: 'pending' } }
          );
        }
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Stripe webhook error:', error.message);
    res.status(400).json({ success: false, message: 'Webhook verification failed' });
  }
};

const handleTamaraWebhook = async (req, res) => {
  try {
    if (!tamaraService.verifyWebhook(req)) {
      return res.status(401).json({ success: false, message: 'Invalid notification token' });
    }

    const { event_type, order_id } = req.body;

    if (event_type === 'order_approved') {
      const payment = await db.Payment.findOne({ where: { tamaraOrderId: order_id, status: 'pending' } });
      if (payment) {
        await payment.update({
          status: 'completed',
          paidAt: new Date(),
        });

        // Update invoice if exists
        await db.Invoice.update(
          { status: 'paid' },
          { where: { orderId: payment.orderId, status: { [Op.ne]: 'paid' } } }
        );

        // Notify buyer
        await db.Notification.create({
          userId: payment.buyerId,
          type: 'payment_completed',
          title: 'Payment Successful',
          message: `Your Tamara payment has been approved successfully.`,
        });

        // Auto-collect commission when payment is confirmed
        await db.Commission.update(
          { status: 'collected' },
          { where: { orderId: payment.orderId, status: 'pending' } }
        );
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Tamara webhook error:', error.message);
    res.status(400).json({ success: false, message: 'Webhook processing failed' });
  }
};

const getPaymentStatus = async (req, res, next) => {
  try {
    const { orderId } = req.params;

    const payment = await db.Payment.findOne({
      where: { orderId },
      order: [['createdAt', 'DESC']],
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'No payment found for this order' });
    }

    res.json({ success: true, data: payment });
  } catch (error) {
    next(error);
  }
};

const requestRefund = async (req, res, next) => {
  try {
    const { paymentId, amount, reason } = req.body;

    const payment = await db.Payment.findOne({
      where: { id: paymentId, buyerId: req.user.id, status: 'completed' },
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: 'Completed payment not found' });
    }

    if (parseFloat(amount) > parseFloat(payment.amount)) {
      return res.status(400).json({ success: false, message: 'Refund amount cannot exceed payment amount' });
    }

    const refund = await db.Refund.create({
      paymentId: payment.id,
      orderId: payment.orderId,
      amount,
      reason,
      status: 'pending',
    });

    // Notify all admins
    const admins = await db.User.findAll({ where: { role: 'admin' } });
    await db.Notification.bulkCreate(
      admins.map(admin => ({
        userId: admin.id,
        type: 'refund_request',
        title: 'Refund Requested',
        message: `A refund of ${amount} SAR has been requested.`,
      }))
    );

    res.status(201).json({ success: true, data: refund });
  } catch (error) {
    next(error);
  }
};

const processRefund = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const refund = await db.Refund.findByPk(id, {
      include: [{ model: db.Payment, as: 'payment' }],
    });

    if (!refund) {
      return res.status(404).json({ success: false, message: 'Refund not found' });
    }

    if (refund.status !== 'pending') {
      return res.status(400).json({ success: false, message: 'Refund already processed' });
    }

    if (status === 'approved') {
      const payment = refund.payment;

      try {
        if (payment.stripePaymentIntentId) {
          const stripeRefund = await stripeService.createRefund(
            payment.stripePaymentIntentId,
            parseFloat(refund.amount)
          );
          await refund.update({
            status: 'processed',
            stripeRefundId: stripeRefund.id,
            processedAt: new Date(),
          });
        } else if (payment.tamaraOrderId) {
          await tamaraService.refund(
            payment.tamaraOrderId,
            parseFloat(refund.amount)
          );
          await refund.update({
            status: 'processed',
            processedAt: new Date(),
          });
        }

        await payment.update({ status: 'refunded' });
      } catch (refundError) {
        console.error('Refund processing error:', refundError.message);
        return res.status(500).json({ success: false, message: 'Failed to process refund with payment provider' });
      }

      // Notify buyer
      await db.Notification.create({
        userId: payment.buyerId,
        type: 'refund_processed',
        title: 'Refund Processed',
        message: `Your refund of ${refund.amount} SAR has been processed.`,
      });
    } else if (status === 'rejected') {
      await refund.update({ status: 'rejected', processedAt: new Date() });

      // Notify buyer
      const payment = refund.payment;
      await db.Notification.create({
        userId: payment.buyerId,
        type: 'refund_rejected',
        title: 'Refund Rejected',
        message: `Your refund request has been rejected.`,
      });
    }

    res.json({ success: true, data: refund });
  } catch (error) {
    next(error);
  }
};

const getPaymentHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const { rows, count } = await db.Payment.findAndCountAll({
      where: { buyerId: req.user.id },
      include: [
        { model: db.Order, as: 'order', attributes: ['id', 'poNumber', 'totalAmount', 'status'] },
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']],
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  initiatePayment,
  handleStripeWebhook,
  handleTamaraWebhook,
  getPaymentStatus,
  requestRefund,
  processRefund,
  getPaymentHistory,
};
