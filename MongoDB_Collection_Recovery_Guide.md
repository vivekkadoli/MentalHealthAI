# MongoDB Atlas Collection Recovery Guide

## 🚨 Immediate Actions for Dropped `journals` Collection

### Step 1: Check MongoDB Atlas Backup Status

1. **Log into MongoDB Atlas**
   - Go to [cloud.mongodb.com](https://cloud.mongodb.com)
   - Navigate to your cluster

2. **Check Backup Configuration**
   - Click on your cluster name
   - Go to "Backup" tab
   - Verify if continuous backups are enabled

### Step 2: Attempt Collection Recovery from Backups

#### Option A: Point-in-Time Recovery (If Available)

1. **Access Backup & Restore**
   ```
   Cluster → Backup → Browse Collections
   ```

2. **Select Recovery Point**
   - Choose a timestamp before the collection was dropped
   - Look for the most recent backup containing the `journals` collection

3. **Restore Process**
   ```
   1. Click "Restore"
   2. Select "Point in Time" recovery
   3. Choose timestamp before deletion
   4. Select "Restore to new cluster" (recommended)
   5. Configure new cluster settings
   6. Start restoration process
   ```

#### Option B: Snapshot Recovery

1. **Find Available Snapshots**
   ```
   Cluster → Backup → Snapshots
   ```

2. **Select Appropriate Snapshot**
   - Choose the most recent snapshot before collection deletion
   - Click "Restore"

3. **Restoration Options**
   ```
   - Restore to new cluster (safest)
   - Restore to existing cluster (overwrites current data)
   ```

### Step 3: If No Backups Available - Recreate Collection Structure

If backups are not available, you'll need to recreate the collection:

#### 3.1 Create New `journals` Collection

```javascript
// Connect to MongoDB and create collection
use your_database_name;
db.createCollection("journals");
```

#### 3.2 Recreate Collection Schema

Based on typical journal entry structure:

```javascript
// Example journal document structure
db.journals.insertOne({
  _id: ObjectId(),
  user: ObjectId("user_id_here"), // Reference to User collection
  title: "Sample Journal Entry",
  content: "Journal entry content...",
  mood: "happy", // or other mood values
  tags: ["personal", "reflection"],
  isPrivate: true,
  createdAt: new Date(),
  updatedAt: new Date()
});
```

#### 3.3 Create Indexes for Performance

```javascript
// Create indexes for better query performance
db.journals.createIndex({ "user": 1 });
db.journals.createIndex({ "createdAt": -1 });
db.journals.createIndex({ "mood": 1 });
db.journals.createIndex({ "tags": 1 });
```

### Step 4: Verify Collection Structure

```javascript
// Check collection exists
show collections;

// Verify indexes
db.journals.getIndexes();

// Check document structure (if any data exists)
db.journals.findOne();
```

## 🛡️ Preventive Measures for Future

### 1. Enable Continuous Backups

1. **In MongoDB Atlas**
   ```
   Cluster → Backup → Turn on Continuous Cloud Backup
   ```

2. **Configure Backup Settings**
   - Retention period: 7+ days recommended
   - Point-in-time recovery window: 24 hours minimum

### 2. Implement Application-Level Safeguards

#### Add Soft Delete Instead of Hard Delete

```javascript
// Instead of dropping collection, mark as deleted
const softDeleteJournal = async (journalId) => {
  await db.journals.updateOne(
    { _id: journalId },
    { 
      $set: { 
        isDeleted: true, 
        deletedAt: new Date() 
      } 
    }
  );
};
```

#### Create Regular Data Exports

```javascript
// Export journals data regularly
const exportJournals = async () => {
  const journals = await db.journals.find({}).toArray();
  const fs = require('fs');
  fs.writeFileSync(
    `journals_backup_${new Date().toISOString().split('T')[0]}.json`,
    JSON.stringify(journals, null, 2)
  );
};
```

### 3. Database Access Controls

1. **Limit Drop Permissions**
   - Create specific roles without drop collection permissions
   - Use principle of least privilege

2. **Enable Database Auditing**
   ```
   // Enable auditing for collection operations
   db.runCommand({
     auditConfig: {
       auditFilter: {
         "atype": { "$in": ["dropCollection", "drop"] }
       }
     }
   });
   ```

### 4. Development Best Practices

#### Use Environment-Specific Databases

```javascript
// Different databases for different environments
const dbName = process.env.NODE_ENV === 'production' 
  ? 'mental_health_prod' 
  : 'mental_health_dev';
```

#### Implement Confirmation Prompts

```javascript
// Add confirmation for destructive operations
const dropCollectionWithConfirmation = async (collectionName) => {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question(`Are you sure you want to drop ${collectionName}? (yes/no): `, (answer) => {
    if (answer.toLowerCase() === 'yes') {
      // Proceed with drop
      console.log('Collection dropped');
    } else {
      console.log('Operation cancelled');
    }
    rl.close();
  });
};
```

## 📋 Recovery Checklist

- [ ] Check MongoDB Atlas backup status
- [ ] Attempt point-in-time recovery if available
- [ ] Try snapshot recovery as alternative
- [ ] If no backups: recreate collection structure
- [ ] Restore indexes for performance
- [ ] Test application functionality
- [ ] Enable continuous backups for future
- [ ] Implement soft delete patterns
- [ ] Set up regular data exports
- [ ] Review and restrict database permissions

## 🆘 Emergency Contacts

- **MongoDB Atlas Support**: Available through Atlas console
- **Community Forums**: [MongoDB Community](https://community.mongodb.com)
- **Documentation**: [MongoDB Atlas Backup Docs](https://docs.atlas.mongodb.com/backup/)

## ⚠️ Important Notes

1. **Time is Critical**: The sooner you attempt recovery, the better your chances
2. **Don't Panic**: Dropped collections can often be recovered from backups
3. **Test Recovery**: Always restore to a new cluster first to verify data integrity
4. **Document Process**: Keep records of what happened for future prevention

Remember: Prevention is always better than recovery. Implement the preventive measures to avoid this situation in the future.
