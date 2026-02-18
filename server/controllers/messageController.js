const { Conversation, Message } = require('../models/Message');

const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id,
    })
      .populate('participants', 'username avatar role')
      .sort({ updatedAt: -1 });
    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getOrCreateConversation = async (req, res) => {
  try {
    const { receiverId } = req.params;
    const senderId = req.user.id;

    let conversation = await Conversation.findOne({
      participants: { $all: [senderId, receiverId] },
    }).populate('participants', 'username avatar role');

    if (!conversation) {
      conversation = new Conversation({
        participants: [senderId, receiverId],
        sellerId: req.user.role === 'freelancer' ? senderId : receiverId,
        buyerId: req.user.role === 'client' ? senderId : receiverId,
      });
      await conversation.save();
      conversation = await conversation.populate('participants', 'username avatar role');
    }

    res.json(conversation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMessages = async (req, res) => {
  try {
    const messages = await Message.find({ conversationId: req.params.conversationId })
      .populate('senderId', 'username avatar')
      .sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const sendMessage = async (req, res) => {
  try {
    const { conversationId, content } = req.body;

    const conversation = await Conversation.findById(conversationId);
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

    if (!conversation.participants.includes(req.user.id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const message = new Message({
      conversationId,
      senderId: req.user.id,
      content,
    });
    await message.save();

    // Update conversation last message and read status
    conversation.lastMessage = content;
    if (req.user.role === 'freelancer') {
      conversation.readBySeller = true;
      conversation.readByBuyer = false;
    } else {
      conversation.readByBuyer = true;
      conversation.readBySeller = false;
    }
    await conversation.save();

    const populated = await message.populate('senderId', 'username avatar');
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const markAsRead = async (req, res) => {
  try {
    const conversation = await Conversation.findById(req.params.conversationId);
    if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

    if (req.user.role === 'freelancer') {
      conversation.readBySeller = true;
    } else {
      conversation.readByBuyer = true;
    }
    await conversation.save();
    res.json({ message: 'Marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getConversations, getOrCreateConversation, getMessages, sendMessage, markAsRead };
