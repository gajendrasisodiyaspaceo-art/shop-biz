const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { messageSchema } = require('../../shared/validators');
const {
  getMessages,
  sendMessage,
  getConversation,
  markAsRead,
} = require('../controllers/messageController');

router.use(auth);

router.get('/', getMessages);
router.post('/', validate(messageSchema), sendMessage);
router.get('/:userId', getConversation);
router.put('/:id/read', markAsRead);

module.exports = router;
