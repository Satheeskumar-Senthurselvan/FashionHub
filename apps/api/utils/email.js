const nodemailer = require('nodemailer');

// Create reusable transporter
const createTransporter = () => {
  // Use environment variables for email configuration
  // For development, you can use Gmail or other SMTP services
  // For production, use services like SendGrid, AWS SES, etc.
  
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASS;
  
  // Check if email credentials are configured
  if (!smtpUser || !smtpPass) {
    const errorMsg = 'Email configuration is missing. Please set SMTP_USER and SMTP_PASS (or EMAIL_USER and EMAIL_PASS) in your environment variables.';
    console.error('❌ Email configuration missing!');
    console.error(`   SMTP_USER: ${smtpUser ? '✅ Set' : '❌ Missing'}`);
    console.error(`   SMTP_PASS: ${smtpPass ? '✅ Set' : '❌ Missing'}`);
    console.error(`   SMTP_HOST: ${process.env.SMTP_HOST || 'Using default: smtp.gmail.com'}`);
    console.error(`   NODE_ENV: ${process.env.NODE_ENV || 'Not set'}`);
    throw new Error(errorMsg);
  }
  
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    // Connection timeout settings (increased for production environments)
    connectionTimeout: 30000, // 30 seconds
    greetingTimeout: 30000, // 30 seconds
    socketTimeout: 30000, // 30 seconds
    // Retry settings
    pool: false, // Disable pooling to avoid connection issues
    maxConnections: 1,
    maxMessages: 1,
    // Add debug option for development
    debug: process.env.NODE_ENV === 'development',
    logger: process.env.NODE_ENV === 'development',
    // TLS options for better connection handling
    tls: {
      rejectUnauthorized: process.env.NODE_ENV !== 'production', // Stricter in production
    },
  });

  return transporter;
};

// Send password reset email with retry logic
const sendPasswordResetEmail = async (email, resetToken, userName, retries = 2) => {
  let lastError;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const transporter = createTransporter();
      
      // Verify connection on first attempt only
      if (attempt === 0) {
        try {
          await transporter.verify();
        } catch (verifyError) {
          console.warn(`[Email] Connection verification failed (attempt ${attempt + 1}/${retries + 1}):`, verifyError.message);
          if (attempt < retries) {
            await new Promise(resolve => setTimeout(resolve, 2000 * (attempt + 1))); // Exponential backoff
            continue;
          }
        }
      }
    
    // Get frontend URL from environment or use default
    // Priority: FRONTEND_URL > NEXT_PUBLIC_FRONTEND_URL > NEXT_PUBLIC_API_URL (with /api removed) > localhost
    let frontendUrl = process.env.FRONTEND_URL || 
                     process.env.NEXT_PUBLIC_FRONTEND_URL ||
                     (process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL.replace('/api', '') : null) ||
                     'http://localhost:3000';
    
    // In production, ensure HTTPS and no localhost
    if (process.env.NODE_ENV === 'production') {
      if (frontendUrl.includes('localhost') || frontendUrl.includes('127.0.0.1')) {
        console.warn('⚠️  WARNING: FRONTEND_URL appears to be localhost in production!');
        console.warn(`   Current FRONTEND_URL: ${frontendUrl}`);
        console.warn('   Please set FRONTEND_URL environment variable to your production domain');
      }
      // Ensure HTTPS in production
      if (!frontendUrl.startsWith('http')) {
        frontendUrl = `https://${frontendUrl}`;
      } else if (frontendUrl.startsWith('http://') && !frontendUrl.includes('localhost')) {
        frontendUrl = frontendUrl.replace('http://', 'https://');
      }
    }
    
    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}`;
    
    // Log the URL being used (helps with debugging)
    if (process.env.NODE_ENV === 'production') {
      console.log(`📧 Password reset URL: ${resetUrl.replace(resetToken, '[TOKEN]')}`);
    }

    const mailOptions = {
      from: `"The North Weave" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@thenorthweave.com'}>`,
      to: email,
      subject: 'Password Reset Request - The North Weave',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">The North Weave</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Password Reset Request</h2>
            <p>Hello ${userName || 'there'},</p>
            <p>We received a request to reset your password for your The North Weave account.</p>
            <p>Click the button below to reset your password:</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                Reset Password
              </a>
            </div>
            <p style="font-size: 12px; color: #666;">Or copy and paste this link into your browser:</p>
            <p style="font-size: 12px; color: #667eea; word-break: break-all;">${resetUrl}</p>
            <p style="font-size: 12px; color: #666; margin-top: 30px;">
              <strong>Important:</strong> This link will expire in 1 hour. If you didn't request this password reset, please ignore this email.
            </p>
            <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 30px 0;">
            <p style="font-size: 12px; color: #666; margin: 0;">
              If you're having trouble clicking the button, copy and paste the URL above into your web browser.
            </p>
          </div>
          <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #999;">
            <p>&copy; ${new Date().getFullYear()} The North Weave. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Password Reset Request - The North Weave
        
        Hello ${userName || 'there'},
        
        We received a request to reset your password for your The North Weave account.
        
        Click the link below to reset your password:
        ${resetUrl}
        
        This link will expire in 1 hour. If you didn't request this password reset, please ignore this email.
        
        © ${new Date().getFullYear()} The North Weave. All rights reserved.
      `,
    };

      const info = await transporter.sendMail(mailOptions);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      lastError = error;
      console.error(`[Email] Error sending password reset email (attempt ${attempt + 1}/${retries + 1}):`, error.message);
      
      // Don't retry on authentication errors
      if (error.code === 'EAUTH') {
        throw new Error('Email authentication failed. Please check your SMTP_USER and SMTP_PASS credentials.');
      }
      
      // Retry on connection/timeout errors
      if (attempt < retries && (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT' || error.message.includes('timeout'))) {
        const delay = 2000 * (attempt + 1); // Exponential backoff: 2s, 4s, 6s
        console.log(`[Email] Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // If this was the last attempt, throw the error
      if (attempt === retries) {
        // Provide helpful error messages
        if (error.code === 'ECONNECTION') {
          throw new Error('Could not connect to SMTP server. Please check your SMTP_HOST and SMTP_PORT settings.');
        } else if (error.code === 'ETIMEDOUT' || error.message.includes('timeout')) {
          throw new Error('SMTP connection timed out. Please check your network connection and SMTP settings.');
        }
        throw error;
      }
    }
  }
  
  // If we get here, all retries failed
  throw lastError || new Error('Failed to send email after multiple attempts');
};

// Send password reset success email
const sendPasswordResetSuccessEmail = async (email, userName) => {
  try {
    const transporter = createTransporter();
    
    const frontendUrl = process.env.FRONTEND_URL || process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:3000';

    const mailOptions = {
      from: `"The North Weave" <${process.env.SMTP_USER || process.env.EMAIL_USER || 'noreply@thenorthweave.com'}>`,
      to: email,
      subject: 'Password Reset Successful - The North Weave',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset Successful</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
            <h1 style="color: white; margin: 0;">The North Weave</h1>
          </div>
          <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; border: 1px solid #e0e0e0;">
            <h2 style="color: #333; margin-top: 0;">Password Reset Successful</h2>
            <p>Hello ${userName || 'there'},</p>
            <p>Your password has been successfully reset.</p>
            <p>If you didn't make this change, please contact us immediately.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${frontendUrl}/login" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                Sign In
              </a>
            </div>
            <p style="font-size: 12px; color: #666; margin-top: 30px;">
              <strong>Security Tip:</strong> If you didn't reset your password, please change it immediately and contact our support team.
            </p>
          </div>
          <div style="text-align: center; margin-top: 20px; font-size: 12px; color: #999;">
            <p>&copy; ${new Date().getFullYear()} The North Weave. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    // Don't throw error for success email - it's not critical
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendPasswordResetSuccessEmail,
};

