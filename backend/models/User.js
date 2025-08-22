const mongoose = require('mongoose');

// Function to generate a unique username
const generateUsername = (email) => {
  const baseUsername = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
  const randomSuffix = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
  return `${baseUsername}${randomSuffix}`;
};

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 20,
    match: /^[a-zA-Z0-9_]+$/
  },
  nickname: { type: String }, // Display name that can be changed
  password: { type: String, required: true },
  bio: { type: String },
  profilePicture: { type: String },
  moods: [{
    value: String,
    date: { type: Date, default: Date.now }
  }],
}, {
  timestamps: true // This adds createdAt and updatedAt fields
});

// Pre-save middleware to generate username if not provided
UserSchema.pre('save', async function(next) {
  if (this.isNew && !this.username) {
    let username = generateUsername(this.email);
    let isUnique = false;
    let attempts = 0;

    while (!isUnique && attempts < 10) {
      const existingUser = await mongoose.model('User').findOne({ username });
      if (!existingUser) {
        isUnique = true;
        this.username = username;
      } else {
        // Generate a new username with different random suffix
        const baseUsername = this.email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
        const randomSuffix = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
        username = `${baseUsername}${randomSuffix}`;
        attempts++;
      }
    }

    if (!isUnique) {
      // Fallback to timestamp-based username
      this.username = `user${Date.now()}`;
    }
  }
  next();
});

module.exports = mongoose.model('User', UserSchema);
