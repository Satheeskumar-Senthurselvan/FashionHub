const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-shop';

async function createAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get admin details from command line arguments or use defaults
    // Optional 5th argument: role (admin, staff, or super_admin)
    const email = process.argv[2] || 'admin@example.com';
    const password = process.argv[3] || 'admin123';
    const name = process.argv[4] || 'Admin User';
    const role = process.argv[5] || 'admin';
    
    // Validate role
    const validRoles = ['customer', 'staff', 'admin', 'super_admin'];
    if (!validRoles.includes(role)) {
      console.error(`❌ Invalid role: ${role}`);
      console.error(`   Valid roles are: ${validRoles.join(', ')}`);
      process.exit(1);
    }

    // Normalize email
    const normalizedEmail = email.toLowerCase().trim();
    
    // Check if admin already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      // Update existing user
      // Note: User model has a pre-save hook that hashes the password automatically
      existingUser.role = role;
      existingUser.password = password; // Plain password - model will hash it
      existingUser.name = name;
      await existingUser.save();
      console.log(`✅ Updated existing user to ${role}`);
      console.log(`   Email: ${normalizedEmail}`);
      console.log(`   Password: ${password}`);
      console.log(`   Name: ${name}`);
      console.log(`   Role: ${role}`);
    } else {
      // Create new user with specified role
      // Note: User model has a pre-save hook that hashes the password automatically
      const user = new User({
        name,
        email: normalizedEmail,
        password: password, // Plain password - model will hash it
        role: role,
      });
      await user.save();
      console.log(`✅ User created successfully!`);
      console.log(`   Email: ${normalizedEmail}`);
      console.log(`   Password: ${password}`);
      console.log(`   Name: ${name}`);
      console.log(`   Role: ${role}`);
    }

    await mongoose.connection.close();
    console.log('\n✅ Done!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error.message);
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    process.exit(1);
  }
}

createAdmin();

