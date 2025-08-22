const Chat = require('../models/Chat');
const jwt = require('jsonwebtoken');

exports.getChatHistory = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;
    const { peerId } = req.params;

    // Get chat history between current user and peer
    const chatHistory = await Chat.find({
      $or: [
        { sender: userId, receiver: peerId },
        { sender: peerId, receiver: userId }
      ]
    })
    .populate('sender', 'username nickname email')
    .populate('receiver', 'username nickname email')
    .sort({ timestamp: 1 }) // Oldest first
    .limit(100); // Limit to last 100 messages

    res.json(chatHistory);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;
    const { receiverId, message } = req.body;

    const chat = new Chat({
      sender: userId,
      receiver: receiverId,
      message: message
    });

    await chat.save();
    
    // Populate sender and receiver info
    await chat.populate('sender', 'username nickname email');
    await chat.populate('receiver', 'username nickname email');

    res.json(chat);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Failed to send message' });
  }
};
