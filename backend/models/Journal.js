const mongoose = require('mongoose');

const JournalSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { 
    type: String, 
    required: true,
    maxlength: 200,
    trim: true
  },
  content: { 
    type: String, 
    required: true,
    maxlength: 10000
  },
  mood: { 
    type: String, 
    enum: [
      'very-happy', 
      'happy', 
      'neutral', 
      'sad', 
      'very-sad', 
      'anxious', 
      'stressed', 
      'calm', 
      'excited', 
      'angry',
      'grateful',
      'hopeful',
      'overwhelmed',
      'peaceful'
    ],
    default: 'neutral'
  },
  tags: [{ 
    type: String,
    maxlength: 50,
    trim: true
  }],
  isPrivate: { 
    type: Boolean, 
    default: true 
  },
  isDeleted: { 
    type: Boolean, 
    default: false 
  },
  deletedAt: { 
    type: Date 
  },
  // Additional fields for mental health tracking
  gratitudeList: [{
    type: String,
    maxlength: 200
  }],
  goals: [{
    text: { type: String, maxlength: 200 },
    completed: { type: Boolean, default: false },
    completedAt: { type: Date }
  }],
  sleepHours: {
    type: Number,
    min: 0,
    max: 24
  },
  exerciseMinutes: {
    type: Number,
    min: 0
  },
  socialInteractions: {
    type: Number,
    min: 0,
    default: 0
  },
  stressLevel: {
    type: Number,
    min: 1,
    max: 10
  },
  energyLevel: {
    type: Number,
    min: 1,
    max: 10
  }
}, {
  timestamps: true // This adds createdAt and updatedAt fields
});

// Indexes for better query performance
JournalSchema.index({ user: 1 });
JournalSchema.index({ createdAt: -1 });
JournalSchema.index({ mood: 1 });
JournalSchema.index({ tags: 1 });
JournalSchema.index({ isDeleted: 1 });
JournalSchema.index({ user: 1, createdAt: -1 }); // Compound index for user's recent entries

// Virtual for formatted date
JournalSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString();
});

// Method to soft delete
JournalSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

// Method to restore from soft delete
JournalSchema.methods.restore = function() {
  this.isDeleted = false;
  this.deletedAt = undefined;
  return this.save();
};

// Static method to find non-deleted entries
JournalSchema.statics.findActive = function(filter = {}) {
  return this.find({ ...filter, isDeleted: { $ne: true } });
};

// Static method to find user's recent entries
JournalSchema.statics.findRecentByUser = function(userId, limit = 10) {
  return this.findActive({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('user', 'username nickname email');
};

// Pre-save middleware to update tags to lowercase
JournalSchema.pre('save', function(next) {
  if (this.tags && this.tags.length > 0) {
    this.tags = this.tags.map(tag => tag.toLowerCase().trim());
  }
  next();
});

module.exports = mongoose.model('Journal', JournalSchema);
