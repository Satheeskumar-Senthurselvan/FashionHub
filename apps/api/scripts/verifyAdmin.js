/**
 * Verify admin user in database
 * Usage: node scripts/verifyAdmin.js [email]
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-shop';

async function verifyAdmin() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    const email = process.argv[2] || 'admin@example.com';
    const normalizedEmail = email.toLowerCase().trim();

    // Find admin user
    const user = await User.findOne({ email: normalizedEmail });
    
    if (!user) {
      console.log(`❌ User not found: ${normalizedEmail}`);
      console.log('\nTo create an admin user, run:');
      console.log('  npm run create-admin [email] [password] [name]');
      await mongoose.connection.close();
      process.exit(1);
    }

    console.log('✅ User found in database:');
    console.log(`   ID: ${user._id}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);
    console.log(`   Has Password: ${!!user.password}`);
    console.log(`   Password Length: ${user.password?.length || 0} characters`);
    console.log(`   Created At: ${user.createdAt}`);

    // Test password if provided
    if (process.argv[3]) {
      const testPassword = process.argv[3];
      const isMatch = await user.comparePassword(testPassword);
      console.log(`\n🔐 Password Test:`);
      console.log(`   Test Password: ${testPassword}`);
      console.log(`   Password Match: ${isMatch ? '✅ YES' : '❌ NO'}`);
      
      if (!isMatch) {
        console.log('\n⚠️  Password does not match!');
        console.log('This could mean:');
        console.log('  1. The password is incorrect');
        console.log('  2. The password was double-hashed (bug in createAdmin script)');
        console.log('\nTo fix, recreate the admin user:');
        console.log(`  npm run create-admin ${normalizedEmail} ${testPassword}`);
      }
    } else {
      console.log('\n💡 To test password, run:');
      console.log(`  node scripts/verifyAdmin.js ${normalizedEmail} [password]`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error verifying admin user:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

verifyAdmin();

