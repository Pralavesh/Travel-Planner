import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.model.js';

dotenv.config();

const cleanupCorruptedUsers = async () => {
  try {
    // Connect to MongoDB
    let mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/travel-planner';
    
    if (mongoURI.includes('mongodb+srv://')) {
      const urlParts = mongoURI.split('?');
      const baseUrl = urlParts[0];
      const queryString = urlParts[1] || '';
      
      if (!baseUrl.includes('/travel-planner') && !baseUrl.endsWith('/')) {
        mongoURI = baseUrl + '/travel-planner' + (queryString ? '?' + queryString : '');
      }
    }
    
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully');

    // Find users without passwordHash
    const corruptedUsers = await User.find({ 
      $or: [
        { passwordHash: { $exists: false } },
        { passwordHash: null },
        { passwordHash: '' }
      ]
    });

    if (corruptedUsers.length === 0) {
      console.log('✅ No corrupted users found.');
      process.exit(0);
    }

    console.log(`\nFound ${corruptedUsers.length} corrupted user(s):`);
    corruptedUsers.forEach(user => {
      console.log(`  - ${user.email} (${user.name})`);
    });

    // Delete corrupted users
    const result = await User.deleteMany({
      $or: [
        { passwordHash: { $exists: false } },
        { passwordHash: null },
        { passwordHash: '' }
      ]
    });

    console.log(`\n✅ Deleted ${result.deletedCount} corrupted user(s).`);
    console.log('You can now sign up again with the same email address.\n');

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

cleanupCorruptedUsers();


