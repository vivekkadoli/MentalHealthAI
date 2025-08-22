# Email Notification Setup Guide

## Overview

The SereneNet platform supports optional email notifications for offline users. The system is designed to work perfectly without email configuration - all other notification methods (real-time Socket.IO and browser notifications) will continue to function normally.

## Quick Start (Optional Email Setup)

### Option 1: Gmail with App Password (Recommended)

1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate an App Password**:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate a new app password for "Mail"
3. **Set Environment Variables**:
   ```bash
   EMAIL_SERVICE=gmail
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-16-character-app-password
   ```

### Option 2: SendGrid (Production Recommended)

1. **Create SendGrid Account** at https://sendgrid.com
2. **Generate API Key** with Mail Send permissions
3. **Set Environment Variables**:
   ```bash
   EMAIL_SERVICE=sendgrid
   EMAIL_USER=apikey
   EMAIL_PASS=your-sendgrid-api-key
   ```

### Option 3: Mailgun

1. **Create Mailgun Account** at https://mailgun.com
2. **Get SMTP Credentials** from your domain settings
3. **Set Environment Variables**:
   ```bash
   EMAIL_SERVICE=mailgun
   EMAIL_USER=your-mailgun-smtp-username
   EMAIL_PASS=your-mailgun-smtp-password
   ```

### Option 4: Custom SMTP Server

```bash
EMAIL_SERVICE=custom
EMAIL_HOST=smtp.your-provider.com
EMAIL_PORT=587
EMAIL_USER=your-username
EMAIL_PASS=your-password
```

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `EMAIL_SERVICE` | No | `gmail` | Email service provider (`gmail`, `sendgrid`, `mailgun`, `custom`) |
| `EMAIL_USER` | No | - | Email username or API key |
| `EMAIL_PASS` | No | - | Email password or API key |
| `EMAIL_HOST` | No | - | SMTP host (required for custom service) |
| `EMAIL_PORT` | No | - | SMTP port (required for custom service) |
| `FRONTEND_URL` | No | `http://localhost:3001` | Frontend URL for email links |

## System Behavior

### When Email is NOT Configured
- ✅ Real-time notifications work normally
- ✅ Browser notifications work normally  
- ✅ System operates without any issues
- ℹ️ Console shows: "Email credentials not provided - email notifications disabled"

### When Email is Configured but Fails
- ✅ Real-time notifications work normally
- ✅ Browser notifications work normally
- ✅ System continues operating normally
- ⚠️ Email service automatically disables after 3 failed attempts
- ℹ️ Detailed error messages in console logs
- 🔄 Automatic retry every 30 minutes

### When Email is Working
- ✅ All notification methods work
- 📧 Offline users (30+ minutes) receive email notifications
- ✅ Automatic retry reset on successful sends

## Troubleshooting

### Gmail Issues

**Error: "Username and Password not accepted"**
- ✅ Enable 2-Factor Authentication
- ✅ Use App Password instead of regular password
- ✅ Visit: https://support.google.com/accounts/answer/185833

**Error: "Less secure app access"**
- ✅ Use App Password (recommended)
- ⚠️ Or enable "Less secure app access" (not recommended)

### Network Issues

**Error: "ENOTFOUND" or "ECONNREFUSED"**
- ✅ Check internet connection
- ✅ Verify SMTP server host and port
- ✅ Check firewall settings

### SendGrid Issues

**Error: "Unauthorized"**
- ✅ Verify API key has Mail Send permissions
- ✅ Check API key is not expired
- ✅ Ensure EMAIL_USER is set to "apikey"

## Testing Email Configuration

The system automatically tests email configuration on startup. Check console logs for:

```
✅ Email service connected successfully
```

Or for issues:

```
❌ Email service connection failed: [error details]
💡 [Helpful suggestions based on error type]
```

## Production Recommendations

1. **Use SendGrid or Mailgun** for production environments
2. **Set up proper DNS records** (SPF, DKIM) for better deliverability
3. **Monitor email service status** through application logs
4. **Set up email service monitoring** alerts if needed

## Security Notes

- Never commit email credentials to version control
- Use environment variables or secure secret management
- Regularly rotate API keys and passwords
- Use App Passwords for Gmail instead of regular passwords

## Support

If you encounter issues:

1. Check the console logs for detailed error messages
2. Verify environment variables are set correctly
3. Test with a simple email service first (like Gmail with App Password)
4. Remember: The system works perfectly without email - it's completely optional!

The notification system is designed to be resilient and will continue operating normally even if email configuration fails.
