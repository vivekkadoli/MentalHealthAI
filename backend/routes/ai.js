const express = require('express');
const router = express.Router();
const { openAiPrompt, getAiChatHistory } = require('../controllers/aiController');

router.post('/prompt', openAiPrompt);
router.get('/history', getAiChatHistory);

module.exports = router;
