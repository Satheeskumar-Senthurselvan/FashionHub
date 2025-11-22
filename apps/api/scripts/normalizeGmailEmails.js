/**
 * Normalize Gmail addresses in the database
 * This script removes dots from Gmail local parts to ensure consistent email handling
 * Usage: node scripts/normalizeGmailEmails.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

// Import the normalization function
const { normalizeGmailAddress } = require('../middleware/validation');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/clothing-shop';

async function normalizeGmailEmails() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB\n');

    // Find all users with Gmail addresses
    const gmailUsers = await User.find({ 
      email: { $regex: /@gmail\.com$/i } 
    });

    console.log(`Found ${gmailUsers.length} Gmail users\n`);

    let updated = 0;
    let skipped = 0;

    for (const user of gmailUsers) {
      const normalizedEmail = normalizeGmailAddress(user.email);
      
      if (normalizedEmail === user.email) {
        console.log(`✓ ${user.email} - already normalized`);
        skipped++;
        continue;
      }

      // Check if normalized email already exists
      const existingUser = await User.findOne({ email: normalizedEmail });
      if (existingUser && existingUser._id.toString() !== user._id.toString()) {
        console.log(`⚠ ${user.email} - normalized to ${normalizedEmail} but that email already exists!`);
        console.log(`  Skipping to avoid duplicate. Please merge manually if needed.`);
        skipped++;
        continue;
      }

      // Update the email
      user.email = normalizedEmail;
      await user.save();
      console.log(`✓ ${user.email} → ${normalizedEmail}`);
      updated++;
    }

    console.log(`\n✅ Normalization complete!`);
    console.log(`   Updated: ${updated}`);
    console.log(`   Skipped: ${skipped}`);
    console.log(`   Total: ${gmailUsers.length}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error normalizing Gmail emails:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
}

normalizeGmailEmails();

