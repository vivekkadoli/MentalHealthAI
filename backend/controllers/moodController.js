const User = require('../models/User');
const jwt = require('jsonwebtoken');

exports.setMood = async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const { mood } = req.body;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    user.moods.push({ value: mood });
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getMoods = async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);
    res.json(user.moods);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateMood = async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const { moodId } = req.params;
  const { mood } = req.body;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    const moodEntry = user.moods.id(moodId);
    if (!moodEntry) {
      return res.status(404).json({ error: 'Mood entry not found' });
    }

    moodEntry.value = mood;
    await user.save();
    res.json({ success: true, mood: moodEntry });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteMood = async (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  const { moodId } = req.params;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    const moodEntry = user.moods.id(moodId);
    if (!moodEntry) {
      return res.status(404).json({ error: 'Mood entry not found' });
    }

    user.moods.pull(moodId);
    await user.save();
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
