# Email Setup Guide for Password Reset

This guide will help you configure email sending for the password reset functionality.

## Quick Setup

### Option 1: Gmail (Recommended for Development)

1. **Enable 2-Step Verification** on your Gmail account
2. **Generate an App Password**:
   - Go to [Google Account Settings](https://myaccount.google.com/)
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
   - Copy the 16-character password

3. **Add to `.env` file** in `apps/api/`:
   ```env
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-16-character-app-password
   FRONTEND_URL=http://localhost:3000
   ```

### Option 2: Other SMTP Services

#### SendGrid
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
FRONTEND_URL=http://localhost:3000
```

#### Mailgun
```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-mailgun-username
SMTP_PASS=your-mailgun-password
FRONTEND_URL=http://localhost:3000
```

#### Outlook/Hotmail
```env
SMTP_HOST=smtp-mail.outlook.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@outlook.com
SMTP_PASS=your-password
FRONTEND_URL=http://localhost:3000
```

## Testing Email Configuration

### Method 1: Test Endpoint (Development Only)

Make a POST request to test your email configuration:

```bash
curl -X POST http://localhost:5001/api/auth/test-email \
  -H "Content-Type: application/json" \
  -d '{"testEmail": "your-email@example.com"}'
```

Or use Postman/Thunder Client with:
- URL: `POST http://localhost:5001/api/auth/test-email`
- Body: `{ "testEmail": "your-email@example.com" }`

### Method 2: Check Server Logs

When you request a password reset, check your server console for:
- ✅ `SMTP connection verified successfully` - Connection works
- ✅ `Password reset email sent successfully!` - Email was sent
- ❌ Error messages will show what's wrong

## Common Issues

### Issue 1: "Email configuration is missing"
**Solution**: Make sure you have `SMTP_USER` and `SMTP_PASS` in your `.env` file

### Issue 2: "EAUTH" Error (Authentication Failed)
**Solution**: 
- For Gmail: Use an App Password, not your regular password
- Check that credentials are correct
- Make sure 2-Step Verification is enabled (for Gmail)

### Issue 3: "ECONNECTION" Error (Connection Failed)
**Solution**:
- Check `SMTP_HOST` and `SMTP_PORT` are correct
- Check your firewall/network settings
- Try different ports (587, 465, 25)

### Issue 4: Email Sent but Not Received
**Solution**:
- Check spam/junk folder
- Verify the email address is correct
- Check email service provider logs
- For Gmail, check if "Less secure app access" is enabled (if not using App Password)

## Environment Variables Reference

| Variable | Description | Example | Required |
|----------|-------------|---------|----------|
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` | Yes |
| `SMTP_PORT` | SMTP server port | `587` | Yes |
| `SMTP_SECURE` | Use SSL/TLS | `false` | No (default: false) |
| `SMTP_USER` | SMTP username/email | `your-email@gmail.com` | Yes |
| `SMTP_PASS` | SMTP password/app password | `abcd efgh ijkl mnop` | Yes |
| `FRONTEND_URL` | Frontend URL for reset links | `http://localhost:3000` | Yes |

**Alternative variable names** (also supported):
- `EMAIL_USER` instead of `SMTP_USER`
- `EMAIL_PASS` instead of `SMTP_PASS`

## Production Recommendations

For production, use professional email services:
- **SendGrid** (Free tier: 100 emails/day)
- **Mailgun** (Free tier: 5,000 emails/month)
- **AWS SES** (Very affordable, pay per email)
- **Postmark** (Great deliverability)

## Troubleshooting Steps

1. **Check `.env` file exists** in `apps/api/` directory
2. **Verify variables are set** (no quotes needed around values)
3. **Restart your server** after changing `.env` file
4. **Check server console** for detailed error messages
5. **Test with the test endpoint** first
6. **Check email spam folder**
7. **Verify SMTP credentials** are correct

## Example `.env` File

```env
# Database
MONGODB_URI=mongodb://localhost:27017/clothing-shop

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRE=7d

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password-here
FRONTEND_URL=http://localhost:3000

# API
NEXT_PUBLIC_API_URL=http://localhost:5001/api
```

## Need Help?

If you're still having issues:
1. Check the server console logs for detailed error messages
2. Use the test endpoint to verify configuration
3. Make sure your email service provider allows SMTP access
4. For Gmail, ensure you're using an App Password, not your regular password

