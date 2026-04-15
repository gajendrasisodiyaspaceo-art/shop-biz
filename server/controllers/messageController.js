const { Op } = require('sequelize');
const db = require('../models');

const getMessages = async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Get latest message per conversation partner using a more targeted query
    const sentPartners = await db.Message.findAll({
      attributes: [[db.sequelize.fn('DISTINCT', db.sequelize.col('receiver_id')), 'partnerId']],
      where: { senderId: userId },
      raw: true,
    });
    const receivedPartners = await db.Message.findAll({
      attributes: [[db.sequelize.fn('DISTINCT', db.sequelize.col('sender_id')), 'partnerId']],
      where: { receiverId: userId },
      raw: true,
    });

    const partnerIds = [...new Set([
      ...sentPartners.map(p => p.partnerId),
      ...receivedPartners.map(p => p.partnerId),
    ])];

    const conversations = await Promise.all(partnerIds.map(async (partnerId) => {
      const [lastMessage, unreadCount, partner] = await Promise.all([
        db.Message.findOne({
          where: {
            [Op.or]: [
              { senderId: userId, receiverId: partnerId },
              { senderId: partnerId, receiverId: userId },
            ],
          },
          order: [['createdAt', 'DESC']],
          include: [
            { model: db.User, as: 'sender', attributes: ['id', 'firstName', 'lastName'], include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }] },
          ],
        }),
        db.Message.count({
          where: { senderId: partnerId, receiverId: userId, isRead: false },
        }),
        db.User.findByPk(partnerId, {
          attributes: ['id', 'firstName', 'lastName'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        }),
      ]);

      return { partnerId, partner, lastMessage, unreadCount };
    }));

    // Sort by last message time
    conversations.sort((a, b) => {
      const aTime = a.lastMessage?.createdAt || 0;
      const bTime = b.lastMessage?.createdAt || 0;
      return new Date(bTime) - new Date(aTime);
    });

    res.json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
};

const sendMessage = async (req, res, next) => {
  try {
    const { receiverId, content, orderId } = req.body;

    const receiver = await db.User.findByPk(receiverId);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Receiver not found' });
    }

    const message = await db.Message.create({
      senderId: req.user.id,
      receiverId,
      content,
      orderId: orderId || null,
    });

    await db.Notification.create({
      userId: receiverId,
      type: 'new_message',
      title: 'New Message',
      message: `You have a new message from ${req.user.firstName} ${req.user.lastName}.`,
    });

    const fullMessage = await db.Message.findByPk(message.id, {
      include: [
        {
          model: db.User,
          as: 'sender',
          attributes: ['id', 'firstName', 'lastName'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
    });

    res.status(201).json({ success: true, data: fullMessage });
  } catch (error) {
    next(error);
  }
};

const getConversation = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const partnerId = req.params.userId;

    const messages = await db.Message.findAll({
      where: {
        [Op.or]: [
          { senderId: userId, receiverId: partnerId },
          { senderId: partnerId, receiverId: userId },
        ],
      },
      include: [
        {
          model: db.User,
          as: 'sender',
          attributes: ['id', 'firstName', 'lastName'],
          include: [{ model: db.BusinessProfile, as: 'businessProfile', attributes: ['companyName', 'companyNameAr'] }],
        },
      ],
      order: [['createdAt', 'ASC']],
    });

    // Mark unread messages as read
    await db.Message.update(
      { isRead: true },
      { where: { senderId: partnerId, receiverId: userId, isRead: false } }
    );

    res.json({ success: true, data: messages });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    await db.Message.update(
      { isRead: true },
      { where: { id: req.params.id, receiverId: req.user.id } }
    );

    res.json({ success: true, message: 'Message marked as read' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMessages,
  sendMessage,
  getConversation,
  markAsRead,
};
