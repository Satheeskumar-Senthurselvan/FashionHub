/**
 * Create a user account
 * Usage: node scripts/createUser.js [email] [password] [name]
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const { normalizeGmailAddress } = require('../middleware/validation');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-shop';

async function createUser() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    const email = process.argv[2] || 'user@example.com';
    const password = process.argv[3] || 'password123';
    const name = process.argv[4] || 'Test User';

    // Normalize email
    let normalizedEmail = email.toLowerCase().trim();
    normalizedEmail = normalizeGmailAddress(normalizedEmail);

    console.log('📋 Creating user with:');
    console.log('   Email:', normalizedEmail);
    console.log('   Name:', name);
    console.log('   Password:', password);
    console.log('');

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      console.log('⚠️ User already exists!');
      console.log('   Email:', existingUser.email);
      console.log('   Name:', existingUser.name);
      console.log('   Role:', existingUser.role);
      console.log('   Has password:', !!existingUser.password);
      await mongoose.connection.close();
      return;
    }

    // Create user
    const user = new User({
      name: name,
      email: normalizedEmail,
      password: password,
      role: 'customer',
    });

    await user.save();
    console.log('✅ User created successfully!');
    console.log('   Email:', user.email);
    console.log('   Name:', user.name);
    console.log('   Password:', password);
    console.log('   Role:', user.role);
    console.log('');
    console.log('You can now use this email for password reset.');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating user:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

createUser();

