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
  
  const isProduction = process.env.NODE_ENV === 'production';
  const smtpPort = parseInt(process.env.SMTP_PORT || '587');
  const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
  const useSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;
  
  // Configuration optimized for containerized production environments
  const transporterConfig = {
    host: smtpHost,
    port: smtpPort,
    secure: useSecure, // true for 465, false for other ports
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    // Connection timeout settings (increased for production environments)
    connectionTimeout: isProduction ? 30000 : 15000, // 30s in production, 15s in dev
    greetingTimeout: isProduction ? 20000 : 10000, // 20s in production, 10s in dev
    socketTimeout: isProduction ? 30000 : 15000, // 30s in production, 15s in dev
    // Retry settings
    pool: false, // Disable pooling to avoid connection issues
    maxConnections: 1,
    maxMessages: 1,
    // Add debug option for development
    debug: !isProduction,
    logger: !isProduction,
    // TLS options for better connection handling
    tls: {
      // In production, be more lenient with TLS to avoid connection issues
      rejectUnauthorized: false, // Allow self-signed certs in production if needed
      minVersion: 'TLSv1.2',
    },
    // Additional options for better compatibility
    requireTLS: smtpPort === 587 && !useSecure, // Require TLS for port 587 when not using SSL
    requireAuth: true,
  };
  
  // For Gmail specifically, log configuration for debugging
  if (smtpHost.includes('gmail.com')) {
    console.log(`[Email] Using Gmail SMTP configuration (host: ${smtpHost}, port: ${smtpPort}, secure: ${useSecure})`);
    console.log(`[Email] Note: Ensure SMTP_PASS is a Gmail App Password (not your regular password)`);
  }
  
  const transporter = nodemailer.createTransport(transporterConfig);

  return transporter;
};

// Send password reset email with retry logic
const sendPasswordResetEmail = async (email, resetToken, userName, retries = 2) => {
  let lastError;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const transporter = createTransporter();
      
      // Skip connection verification in production - it often times out due to network restrictions
      // In production containers, verification frequently fails even when sending works
      if (attempt === 0 && process.env.NODE_ENV !== 'production') {
        try {
          // Only verify in development with a short timeout
          await Promise.race([
            transporter.verify(),
            new Promise((_, reject) => 
              setTimeout(() => reject(new Error('Verification timeout')), 5000)
            )
          ]);
          console.log('[Email] ✅ SMTP connection verified');
        } catch (verifyError) {
          console.warn(`[Email] Connection verification skipped (non-blocking):`, verifyError.message);
          // Don't fail - continue to try sending
        }
      } else if (attempt === 0 && process.env.NODE_ENV === 'production') {
        // Skip verification entirely in production - just try to send
        console.log('[Email] Skipping connection verification in production (sending directly)...');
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

      // Send email with a reasonable timeout (increased for production)
      const sendTimeout = process.env.NODE_ENV === 'production' ? 30000 : 15000;
      const sendPromise = transporter.sendMail(mailOptions);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error(`Email send operation timed out after ${sendTimeout/1000} seconds`)), sendTimeout)
      );
      
      const info = await Promise.race([sendPromise, timeoutPromise]);
      console.log(`[Email] ✅ Password reset email sent successfully to ${email}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      lastError = error;
      console.error(`[Email] Error sending password reset email (attempt ${attempt + 1}/${retries + 1}):`, error.message);
      
      // Don't retry on authentication errors
      if (error.code === 'EAUTH') {
        throw new Error('Email authentication failed. Please check your SMTP_USER and SMTP_PASS credentials.');
      }
      
      // Retry on connection/timeout errors with exponential backoff
      if (attempt < retries && (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT' || error.message.includes('timeout') || error.message.includes('Connection timeout'))) {
        const delay = 4000 * (attempt + 1); // Exponential backoff: 4s, 8s
        console.log(`[Email] Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        continue;
      }
      
      // If this was the last attempt, throw the error with helpful troubleshooting info
      if (attempt === retries) {
        const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
        const smtpPort = process.env.SMTP_PORT || '587';
        
        // Provide helpful error messages with troubleshooting tips
        if (error.code === 'ECONNECTION') {
          let troubleshooting = `Could not connect to SMTP server at ${smtpHost}:${smtpPort}. `;
          if (smtpHost.includes('gmail.com')) {
            troubleshooting += 'For Gmail: Ensure you\'re using an App Password (not your regular password), and that port 587 or 465 is not blocked by your hosting provider.';
          }
          throw new Error(troubleshooting);
        } else if (error.code === 'ETIMEDOUT' || error.message.includes('timeout') || error.message.includes('Connection timeout')) {
          let troubleshooting = `SMTP connection timed out to ${smtpHost}:${smtpPort}. `;
          if (smtpHost.includes('gmail.com')) {
            troubleshooting += 'Troubleshooting: 1) Verify SMTP_PORT (try 465 with SMTP_SECURE=true), 2) Check if your hosting provider blocks SMTP ports, 3) Ensure SMTP_PASS is a Gmail App Password, 4) Try a different email service like SendGrid or AWS SES for better reliability.';
          } else {
            troubleshooting += 'Please check your network connection and firewall settings. Some hosting providers block SMTP ports.';
          }
          throw new Error(troubleshooting);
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

