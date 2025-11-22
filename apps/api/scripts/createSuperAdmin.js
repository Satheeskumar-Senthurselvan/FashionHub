/**
 * Create a super admin user
 * Usage: node scripts/createSuperAdmin.js [email] [password] [name]
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-shop';

async function createSuperAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Get super admin details from command line arguments or use defaults
    const email = process.argv[2] || 'superadmin@example.com';
    const password = process.argv[3] || 'SuperAdmin123';
    const name = process.argv[4] || 'Super Admin';

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();
    
    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      // Update existing user to super_admin
      // Note: User model has a pre-save hook that hashes the password automatically
      existingUser.role = 'super_admin';
      existingUser.password = password; // Plain password - model will hash it
      existingUser.name = name;
      await existingUser.save();
      console.log(`✅ Updated existing user to super_admin`);
      console.log(`   Email: ${normalizedEmail}`);
      console.log(`   Password: ${password}`);
      console.log(`   Name: ${name}`);
    } else {
      // Create new super admin user
      // Note: User model has a pre-save hook that hashes the password automatically
      const superAdmin = new User({
        name,
        email: normalizedEmail,
        password: password, // Plain password - model will hash it
        role: 'super_admin',
      });
      await superAdmin.save();
      console.log(`✅ Super admin user created successfully!`);
      console.log(`   Email: ${normalizedEmail}`);
      console.log(`   Password: ${password}`);
      console.log(`   Name: ${name}`);
      console.log(`\n⚠️  IMPORTANT: Super admin has full access to manage the entire website.`);
      console.log(`   Keep these credentials secure!`);
    }

    await mongoose.connection.close();
    console.log('\n✅ Done!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating super admin user:', error.message);
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
}

createSuperAdmin();

