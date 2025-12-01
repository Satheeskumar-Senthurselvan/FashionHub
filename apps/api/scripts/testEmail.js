/**
 * Test Email Configuration
 * This script tests if your email configuration is set up correctly
 * 
 * Usage: node scripts/testEmail.js [test-email@example.com]
 */

require('dotenv').config();
const nodemailer = require('nodemailer');

async function testEmail() {
  console.log('\n🧪 Testing Email Configuration...\n');
  
  // Check environment variables
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  let smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const smtpPort = process.env.SMTP_PORT || 587;
  
  // Validate SMTP_HOST - it should not be an email address
  if (smtpHost.includes('@')) {
    console.error('❌ ERROR: SMTP_HOST is set to an email address!');
    console.error('   Current value:', smtpHost);
    console.error('');
    console.error('SMTP_HOST should be the SMTP server hostname, not an email address.');
    console.error('   For Gmail: smtp.gmail.com');
    console.error('   For Outlook: smtp-mail.outlook.com');
    console.error('   For SendGrid: smtp.sendgrid.net');
    console.error('');
    console.error('The email address should be in SMTP_USER, not SMTP_HOST.');
    console.error('   SMTP_USER:', smtpUser || 'NOT SET');
    console.error('');
    console.error('Please fix your .env file:');
    console.error('   SMTP_HOST=smtp.gmail.com  ← Server hostname');
    console.error('   SMTP_USER=your-email@gmail.com  ← Your email address');
    process.exit(1);
  }
  
  console.log('📋 Configuration Check:');
  console.log('   SMTP_HOST:', smtpHost, smtpHost.includes('@') ? '❌ WRONG (should be hostname, not email)' : '✅');
  console.log('   SMTP_PORT:', smtpPort);
  console.log('   SMTP_USER:', smtpUser || '❌ NOT SET');
  console.log('   SMTP_PASS:', smtpPass ? '✅ SET' : '❌ NOT SET');
  console.log('   FRONTEND_URL:', process.env.FRONTEND_URL || '❌ NOT SET');
  console.log('');
  
  if (!smtpUser || !smtpPass) {
    console.error('❌ ERROR: Email configuration is missing!');
    console.error('');
    console.error('Please add these to your .env file in apps/api/:');
    console.error('   SMTP_USER=your-email@gmail.com');
    console.error('   SMTP_PASS=your-app-password');
    console.error('');
    console.error('For Gmail:');
    console.error('   1. Enable 2-Step Verification');
    console.error('   2. Generate an App Password at: https://myaccount.google.com/apppasswords');
    console.error('   3. Use the 16-character app password (not your regular password)');
    process.exit(1);
  }
  
  // Get test email from command line or use default
  const testEmail = process.argv[2] || smtpUser;
  
  console.log('📧 Testing email to:', testEmail);
  console.log('');
  
  try {
    // Create transporter
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort),
      secure: smtpPort === '465',
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
      debug: true,
      logger: true,
    });
    
    console.log('🔌 Verifying SMTP connection...');
    
    // Verify connection
    await transporter.verify();
    console.log('✅ SMTP connection verified successfully!\n');
    
    // Send test email
    console.log('📨 Sending test email...');
    const info = await transporter.sendMail({
      from: `"The North Weave" <${smtpUser}>`,
      to: testEmail,
      subject: 'Test Email - The North Weave',
      html: `
        <h2>Email Test Successful! ✅</h2>
        <p>If you received this email, your email configuration is working correctly.</p>
        <p>You can now use the password reset feature.</p>
      `,
      text: 'Email Test Successful! If you received this email, your email configuration is working correctly.',
    });
    
    console.log('✅ Test email sent successfully!');
    console.log('   Message ID:', info.messageId);
    console.log('   Response:', info.response);
    console.log('');
    console.log('📬 Please check your inbox (and spam folder) for the test email.');
    console.log('');
    
  } catch (error) {
    console.error('❌ ERROR: Email test failed!\n');
    console.error('Error Code:', error.code);
    console.error('Error Message:', error.message);
    console.error('');
    
    if (error.code === 'EAUTH') {
      console.error('🔐 Authentication Failed!');
      console.error('   - Check that SMTP_USER and SMTP_PASS are correct');
      console.error('   - For Gmail: Use an App Password, not your regular password');
      console.error('   - Make sure 2-Step Verification is enabled');
    } else if (error.code === 'ECONNECTION') {
      console.error('🔌 Connection Failed!');
      console.error('   - Check SMTP_HOST and SMTP_PORT are correct');
      console.error('   - Check your internet connection');
      console.error('   - Check firewall settings');
    } else if (error.code === 'ETIMEDOUT') {
      console.error('⏱️ Connection Timed Out!');
      console.error('   - Check SMTP_HOST and SMTP_PORT');
      console.error('   - Check your network connection');
    } else {
      console.error('Full error:', error);
    }
    
    console.error('');
    process.exit(1);
  }
}

testEmail();

