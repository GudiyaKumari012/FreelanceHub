const express = require('express');
const router = express.Router();
const { getConversations, getOrCreateConversation, getMessages, sendMessage, markAsRead } = require('../controllers/messageController');
const { verifyToken } = require('../middleware/auth');

router.get('/conversations', verifyToken, getConversations);
router.get('/conversations/:receiverId', verifyToken, getOrCreateConversation);
router.get('/:conversationId', verifyToken, getMessages);
router.post('/', verifyToken, sendMessage);
router.put('/:conversationId/read', verifyToken, markAsRead);

module.exports = router;
