// Free Mental Health Chatbot - No API keys required
const MentalHealthChatbot = require('../services/mentalHealthChatbot');
const AiChat = require('../models/AiChat');
const jwt = require('jsonwebtoken');

const chatbot = new MentalHealthChatbot();

exports.openAiPrompt = async (req, res) => {
  try {
    const { prompt } = req.body;
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    // Generate response using our free mental health chatbot
    const response = chatbot.generateResponse(prompt);

    // Save the chat history
    const aiChat = new AiChat({
      user: userId,
      userMessage: prompt,
      aiResponse: response
    });
    await aiChat.save();

    res.json({ response });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ response: "I'm here to help, but I'm having trouble right now. Please try again, and remember that if you're in crisis, you can reach out to a mental health professional or crisis helpline." });
  }
};

exports.getAiChatHistory = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded.userId;

    const chatHistory = await AiChat.find({ user: userId })
      .sort({ timestamp: -1 })
      .limit(50); // Limit to last 50 conversations

    res.json(chatHistory);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Failed to fetch chat history' });
  }
};
