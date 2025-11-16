const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '../backend/.env' });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/voting-system';

const User = require('../backend/models/User');
const Election = require('../backend/models/Election');
const Voter = require('../backend/models/Voter');

async function seedData() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data (optional - comment out if you want to keep existing data)
    // await User.deleteMany({});
    // await Election.deleteMany({});
    // await Voter.deleteMany({});

    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@voting.com' });
    if (!adminExists) {
      const admin = await User.create({
        username: 'admin',
        email: 'admin@voting.com',
        password: 'admin123',
        role: 'admin',
      });
      console.log('✓ Admin user created:', admin.email);
    } else {
      console.log('✓ Admin user already exists');
    }

    // Sample wallet addresses (Ganache default accounts)
    const sampleWallets = [
      '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
      '0x8ba1f109551bD432803012645Hac136cC38C4A6b',
      '0xAb8483F64d9C95d4Cb2D63c7Cb9F1C5D4e5F3C8e',
      '0x1234567890123456789012345678901234567890',
      '0xABCDEFABCDEFABCDEFABCDEFABCDEFABCDEFABCD',
    ];

    console.log('\nSample wallet addresses for testing:');
    sampleWallets.forEach((wallet, index) => {
      console.log(`  ${index + 1}. ${wallet}`);
    });

    console.log('\n=== Seeding Complete ===');
    console.log('You can now:');
    console.log('1. Create elections via the admin dashboard');
    console.log('2. Register voters using the sample wallet addresses');
    console.log('3. Test voting functionality');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seedData();
