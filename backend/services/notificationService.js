const nodemailer = require('nodemailer');
const User = require('../models/User');

class NotificationService {
  constructor() {
    // Email configuration and status
    this.emailTransporter = null;
    this.emailEnabled = false;
    this.emailConfigured = false;
    this.lastEmailError = null;
    this.emailRetryCount = 0;
    this.maxEmailRetries = 3;

    // Initialize email service
    this.initializeEmailService();

    // Store active users and their last activity
    this.activeUsers = new Map();
    this.userSockets = new Map(); // userId -> socketId mapping

    console.log(`📧 Email notifications: ${this.emailEnabled ? 'ENABLED' : 'DISABLED'}`);
  }

  initializeEmailService() {
    try {
      // Check if email credentials are provided
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log('📧 Email credentials not provided - email notifications disabled');
        console.log('💡 To enable email notifications, set EMAIL_USER and EMAIL_PASS environment variables');
        return;
      }

      // Determine email service configuration
      const emailConfig = this.getEmailConfig();

      if (emailConfig) {
        this.emailTransporter = nodemailer.createTransport(emailConfig);
        this.emailConfigured = true;

        // Test email connection
        this.testEmailConnection();
      }
    } catch (error) {
      console.error('❌ Failed to initialize email service:', error.message);
      this.emailEnabled = false;
    }
  }

  getEmailConfig() {
    const emailUser = process.env.EMAIL_USER;
    const emailPass = process.env.EMAIL_PASS;
    const emailService = process.env.EMAIL_SERVICE || 'gmail';
    const emailHost = process.env.EMAIL_HOST;
    const emailPort = process.env.EMAIL_PORT;

    // Support multiple email providers
    if (emailService.toLowerCase() === 'gmail') {
      return {
        service: 'gmail',
        auth: {
          user: emailUser,
          pass: emailPass
        },
        secure: true
      };
    } else if (emailService.toLowerCase() === 'sendgrid') {
      return {
        host: 'smtp.sendgrid.net',
        port: 587,
        secure: false,
        auth: {
          user: 'apikey',
          pass: emailPass // SendGrid API key
        }
      };
    } else if (emailService.toLowerCase() === 'mailgun') {
      return {
        host: 'smtp.mailgun.org',
        port: 587,
        secure: false,
        auth: {
          user: emailUser,
          pass: emailPass
        }
      };
    } else if (emailHost && emailPort) {
      // Custom SMTP configuration
      return {
        host: emailHost,
        port: parseInt(emailPort),
        secure: emailPort === '465',
        auth: {
          user: emailUser,
          pass: emailPass
        }
      };
    }

    return null;
  }

  async testEmailConnection() {
    if (!this.emailTransporter) return;

    try {
      await this.emailTransporter.verify();
      this.emailEnabled = true;
      this.emailRetryCount = 0;
      this.lastEmailError = null;
      console.log('✅ Email service connected successfully');
    } catch (error) {
      this.emailEnabled = false;
      this.lastEmailError = error.message;
      console.error('❌ Email service connection failed:', error.message);

      // Provide helpful error messages
      if (error.message.includes('Username and Password not accepted')) {
        console.log('💡 Gmail users: Enable 2FA and use App Password instead of regular password');
        console.log('💡 Visit: https://support.google.com/accounts/answer/185833');
      } else if (error.message.includes('Less secure app access')) {
        console.log('💡 Gmail users: Enable "Less secure app access" or use App Password');
      }

      console.log('📧 Email notifications will be disabled. Other notification methods will continue to work.');
    }
  }

  // Track user activity
  setUserActive(userId, socketId) {
    this.activeUsers.set(userId, {
      lastActivity: Date.now(),
      socketId: socketId,
      isActive: true
    });
    this.userSockets.set(userId, socketId);
  }

  // Mark user as inactive
  setUserInactive(userId) {
    if (this.activeUsers.has(userId)) {
      const userData = this.activeUsers.get(userId);
      userData.isActive = false;
      userData.lastActivity = Date.now();
    }
    this.userSockets.delete(userId);
  }

  // Check if user is currently active
  isUserActive(userId) {
    const userData = this.activeUsers.get(userId);
    if (!userData) return false;
    
    // Consider user inactive if no activity for more than 5 minutes
    const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
    return userData.isActive && userData.lastActivity > fiveMinutesAgo;
  }

  // Get user's socket ID
  getUserSocketId(userId) {
    return this.userSockets.get(userId);
  }

  // Send real-time notification via Socket.IO
  sendRealTimeNotification(io, userId, notification) {
    let sent = false;

    // Try sending to specific socket ID first
    const socketId = this.getUserSocketId(userId);
    if (socketId) {
      console.log(`📡 Sending real-time notification to socket ${socketId} for user ${userId}`);
      io.to(socketId).emit('notification', notification);
      sent = true;
    }

    // Also send to user room as fallback (in case socket ID mapping is stale)
    console.log(`📡 Sending real-time notification to user room ${userId}`);
    io.to(userId).emit('notification', notification);
    sent = true;

    return sent;
  }

  // Send browser push notification
  sendBrowserNotification(io, userId, notification) {
    let sent = false;

    const browserNotificationData = {
      title: notification.title,
      body: notification.message,
      icon: '/favicon.ico',
      tag: notification.type,
      requireInteraction: true
    };

    // Try sending to specific socket ID first
    const socketId = this.getUserSocketId(userId);
    if (socketId) {
      console.log(`🔔 Sending browser notification to socket ${socketId} for user ${userId}`);
      io.to(socketId).emit('browserNotification', browserNotificationData);
      sent = true;
    }

    // Also send to user room as fallback
    console.log(`🔔 Sending browser notification to user room ${userId}`);
    io.to(userId).emit('browserNotification', browserNotificationData);
    sent = true;

    return sent;
  }

  // Send email notification with robust error handling
  async sendEmailNotification(userId, subject, message) {
    // Check if email service is enabled and configured
    if (!this.emailEnabled || !this.emailTransporter) {
      console.log('📧 Email service not available - skipping email notification');
      return { success: false, reason: 'Email service not configured' };
    }

    // Check retry limit
    if (this.emailRetryCount >= this.maxEmailRetries) {
      console.log('📧 Email retry limit reached - skipping email notification');
      return { success: false, reason: 'Email retry limit exceeded' };
    }

    try {
      const user = await User.findById(userId);
      if (!user || !user.email) {
        console.log('📧 User not found or no email address');
        return { success: false, reason: 'User not found or no email' };
      }

      const mailOptions = {
        from: process.env.EMAIL_USER || 'noreply@serene-net.com',
        to: user.email,
        subject: `SereneNet - ${subject}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 20px; text-align: center;">
              <h1 style="color: white; margin: 0;">🧠 SereneNet</h1>
              <p style="color: white; margin: 5px 0 0 0;">Mental Health Support Platform</p>
            </div>
            <div style="padding: 20px; background: #f9f9f9;">
              <h2 style="color: #333;">${subject}</h2>
              <p style="color: #666; line-height: 1.6;">${message}</p>
              <div style="margin-top: 20px; text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3001'}"
                   style="background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
                  Open SereneNet
                </a>
              </div>
            </div>
            <div style="padding: 15px; text-align: center; color: #999; font-size: 12px;">
              <p>You received this because you have an account on SereneNet.</p>
              <p>If you don't want to receive these notifications, you can update your preferences in your account settings.</p>
            </div>
          </div>
        `
      };

      await this.emailTransporter.sendMail(mailOptions);

      // Reset retry count on successful send
      this.emailRetryCount = 0;
      this.lastEmailError = null;

      console.log(`✅ Email notification sent successfully to ${user.email}`);
      return { success: true, recipient: user.email };

    } catch (error) {
      this.emailRetryCount++;
      this.lastEmailError = error.message;

      console.error(`❌ Email notification failed (attempt ${this.emailRetryCount}/${this.maxEmailRetries}):`, error.message);

      // Disable email service if authentication fails
      if (error.code === 'EAUTH' || error.message.includes('Username and Password not accepted')) {
        this.emailEnabled = false;
        console.log('🚫 Email service disabled due to authentication failure');
        console.log('💡 Please check your email credentials and configuration');
      }

      // Provide specific error guidance
      if (error.message.includes('ENOTFOUND')) {
        console.log('💡 Network error: Check your internet connection and SMTP server settings');
      } else if (error.message.includes('ECONNREFUSED')) {
        console.log('💡 Connection refused: Check SMTP server host and port settings');
      }

      return {
        success: false,
        error: error.message,
        retryCount: this.emailRetryCount,
        disabled: !this.emailEnabled
      };
    }
  }

  // Handle new chat message notification
  async handleChatMessageNotification(io, senderId, receiverId, message) {
    try {
      const sender = await User.findById(senderId);
      const receiver = await User.findById(receiverId);
      
      if (!sender || !receiver) return;

      const notification = {
        id: Date.now().toString(),
        type: 'chat_message',
        title: 'New Message',
        message: `${sender.nickname || sender.email} sent you a message`,
        senderId: senderId,
        senderName: sender.nickname || sender.email,
        messagePreview: message.length > 50 ? message.substring(0, 50) + '...' : message,
        timestamp: new Date(),
        read: false
      };

      // Try real-time notification first
      const realTimeSent = this.sendRealTimeNotification(io, receiverId, notification);
      
      if (realTimeSent) {
        console.log(`Real-time notification sent to user ${receiverId}`);
      } else {
        console.log(`User ${receiverId} is offline, checking for other notification methods`);
        
        // If user is not active, send browser notification if they have the app open
        const browserNotificationSent = this.sendBrowserNotification(io, receiverId, notification);
        
        if (!browserNotificationSent) {
          // If user has been offline for more than 30 minutes, send email
          const userData = this.activeUsers.get(receiverId);
          const thirtyMinutesAgo = Date.now() - (30 * 60 * 1000);
          
          if (!userData || userData.lastActivity < thirtyMinutesAgo) {
            const emailResult = await this.sendEmailNotification(
              receiverId,
              'New Message from ' + (sender.nickname || sender.email),
              `You have received a new message from ${sender.nickname || sender.email} on SereneNet. Log in to read and respond to your message.`
            );

            if (emailResult.success) {
              console.log(`📧 Email notification sent to offline user ${receiverId}`);
            } else {
              console.log(`📧 Email notification failed for user ${receiverId}: ${emailResult.reason || emailResult.error}`);
            }
          }
        }
      }

      return notification;
    } catch (error) {
      console.error('Error handling chat message notification:', error);
      return null;
    }
  }

  // Clean up inactive users periodically
  cleanupInactiveUsers() {
    const oneHourAgo = Date.now() - (60 * 60 * 1000);
    
    for (const [userId, userData] of this.activeUsers.entries()) {
      if (userData.lastActivity < oneHourAgo) {
        this.activeUsers.delete(userId);
        this.userSockets.delete(userId);
      }
    }
  }

  // Update user activity
  updateUserActivity(userId) {
    if (this.activeUsers.has(userId)) {
      this.activeUsers.get(userId).lastActivity = Date.now();
    }
  }

  // Get email service status
  getEmailStatus() {
    return {
      enabled: this.emailEnabled,
      configured: this.emailConfigured,
      lastError: this.lastEmailError,
      retryCount: this.emailRetryCount,
      maxRetries: this.maxEmailRetries
    };
  }

  // Reset email service (for retry attempts)
  async resetEmailService() {
    if (this.emailConfigured && !this.emailEnabled) {
      console.log('🔄 Attempting to reset email service...');
      this.emailRetryCount = 0;
      this.lastEmailError = null;
      await this.testEmailConnection();
    }
  }

  // Periodic email service health check
  async performHealthCheck() {
    if (this.emailConfigured && !this.emailEnabled && this.emailRetryCount < this.maxEmailRetries) {
      console.log('🏥 Performing email service health check...');
      await this.resetEmailService();
    }
  }
}

// Create singleton instance
const notificationService = new NotificationService();

// Clean up inactive users every 15 minutes
setInterval(() => {
  notificationService.cleanupInactiveUsers();
}, 15 * 60 * 1000);

// Perform email service health check every 30 minutes
setInterval(() => {
  notificationService.performHealthCheck();
}, 30 * 60 * 1000);

module.exports = notificationService;
