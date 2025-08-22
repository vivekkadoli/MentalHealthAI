const express = require('express');
const router = express.Router();
const { setMood, getMoods, updateMood, deleteMood } = require('../controllers/moodController');

router.post('/', setMood);
router.get('/', getMoods);
router.put('/:moodId', updateMood);
router.delete('/:moodId', deleteMood);

module.exports = router;
