const User = require('../models/User');
const jwt = require('jsonwebtoken');

exports.getUsers = async (req, res) => {
  try {
    // Exclude the current user by query param if passed for frontend (optional)
    const excludeId = req.query.excludeId;
    let query = {};
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const users = await User.find(query, { password: 0 }); // Exclude password in result
    res.json(users);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getUserProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId, { password: 0 });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      _id: user._id,
      email: user.email,
      username: user.username,
      nickname: user.nickname,
      bio: user.bio,
      profilePicture: user.profilePicture,
      joinedAt: user.createdAt
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateUserProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const { nickname, bio, profilePicture } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      decoded.userId,
      {
        nickname: nickname || undefined,
        bio: bio || undefined,
        profilePicture: profilePicture || undefined
      },
      { new: true, runValidators: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      success: true,
      user: {
        _id: updatedUser._id,
        email: updatedUser.email,
        username: updatedUser.username,
        nickname: updatedUser.nickname,
        bio: updatedUser.bio,
        profilePicture: updatedUser.profilePicture,
        joinedAt: updatedUser.createdAt
      }
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
