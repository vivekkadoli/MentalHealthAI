const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.signup = async (req, res) => {
  const { email, password, nickname } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ email, password: hashed, nickname });
    await user.save();
    res.status(201).json({ message: 'User registered' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });

    // Return user data along with token and userId
    const userData = {
      _id: user._id,
      email: user.email,
      username: user.username,
      nickname: user.nickname,
      bio: user.bio,
      profilePicture: user.profilePicture,
      joinedAt: user.createdAt
    };

    res.json({ token, userId: user._id, user: userData });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

