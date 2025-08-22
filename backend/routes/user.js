const express = require('express');
const router = express.Router();
const { getUsers, getUserProfile, updateUserProfile } = require('../controllers/userController');

router.get('/', getUsers);
router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);

module.exports = router;
