const express = require('express');
const router = express.Router();
const { getChatHistory, sendMessage } = require('../controllers/chatController');

router.get('/history/:peerId', getChatHistory);
router.post('/send', sendMessage);

module.exports = router;
