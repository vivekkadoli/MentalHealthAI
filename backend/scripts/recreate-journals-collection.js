require('dotenv').config();
const mongoose = require('mongoose');

// Journal Schema Definition
const journalSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  title: { 
    type: String, 
    required: true,
    maxlength: 200
  },
  content: { 
    type: String, 
    required: true,
    maxlength: 10000
  },
  mood: { 
    type: String, 
    enum: ['very-happy', 'happy', 'neutral', 'sad', 'very-sad', 'anxious', 'stressed', 'calm', 'excited', 'angry'],
    default: 'neutral'
  },
  tags: [{ 
    type: String,
    maxlength: 50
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
  }
}, {
  timestamps: true // This adds createdAt and updatedAt fields
});

// Create indexes for better performance
journalSchema.index({ user: 1 });
journalSchema.index({ createdAt: -1 });
journalSchema.index({ mood: 1 });
journalSchema.index({ tags: 1 });
journalSchema.index({ isDeleted: 1 });

async function recreateJournalsCollection() {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Check if journals collection already exists
    const collections = await mongoose.connection.db.listCollections().toArray();
    const journalsExists = collections.some(col => col.name === 'journals');

    if (journalsExists) {
      console.log('⚠️  Journals collection already exists');
      console.log('   If you want to recreate it, please drop it first manually');
      return;
    }

    // Create the Journal model (this will create the collection)
    const Journal = mongoose.model('Journal', journalSchema);

    // Create a sample document to ensure collection is created
    console.log('📝 Creating journals collection with proper schema...');
    
    // The collection will be created when we define the model
    // Let's verify it was created by listing collections again
    const updatedCollections = await mongoose.connection.db.listCollections().toArray();
    const journalsCreated = updatedCollections.some(col => col.name === 'journals');

    if (journalsCreated) {
      console.log('✅ Journals collection created successfully');
    } else {
      // Force creation by inserting and immediately removing a dummy document
      const dummyJournal = new Journal({
        user: new mongoose.Types.ObjectId(),
        title: 'Dummy Entry',
        content: 'This is a dummy entry to create the collection'
      });
      
      await dummyJournal.save();
      await Journal.deleteOne({ _id: dummyJournal._id });
      console.log('✅ Journals collection created successfully');
    }

    // Verify indexes were created
    const indexes = await Journal.collection.getIndexes();
    console.log('📊 Created indexes:', Object.keys(indexes));

    console.log('\n🎉 Journals collection recreation completed!');
    console.log('\n📋 Collection Details:');
    console.log('   - Collection Name: journals');
    console.log('   - Schema: User reference, title, content, mood, tags, privacy settings');
    console.log('   - Indexes: user, createdAt, mood, tags, isDeleted');
    console.log('   - Soft Delete: Enabled (isDeleted field)');

  } catch (error) {
    console.error('❌ Error recreating journals collection:', error);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
}

// Run the script
if (require.main === module) {
  recreateJournalsCollection();
}

module.exports = { recreateJournalsCollection };
