/**
 * Create a test user for development
 * Usage: node scripts/createTestUser.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-shop';

async function createTestUser() {
  try {
    // Prevent running in production
    if (process.env.NODE_ENV === 'production') {
      console.error('❌ Test user creation is disabled in production for security.')
      process.exit(1)
    }

    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const testEmail = 'test@example.com';
    const testPassword = 'Test1234'; // Meets password requirements

    // Check if user already exists
    const existingUser = await User.findOne({ email: testEmail });
    if (existingUser) {
      console.log('Test user already exists!');
      console.log('Email:', testEmail);
      console.log('Password:', testPassword);
      await mongoose.connection.close();
      return;
    }

    // Create test user
    const user = new User({
      name: 'Test User',
      email: testEmail,
      password: testPassword,
      role: 'customer',
    });

    await user.save();
    console.log('✅ Test user created successfully!');
    console.log('Email:', testEmail);
    console.log('Password:', testPassword);
    console.log('\nYou can now login with these credentials.');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Error creating test user:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

createTestUser();

