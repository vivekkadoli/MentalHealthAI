require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const aiRoutes = require('./routes/ai');
const authRoutes = require('./routes/auth');
const moodRoutes = require('./routes/mood');
const userRoutes = require('./routes/user'); // NEW
const chatRoutes = require('./routes/chat');

const Chat = require('./models/Chat');

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.log(err));

app.use('/api/auth', authRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/users', userRoutes); // NEW
app.use('/api/ai', aiRoutes);
app.use('/api/chat', chatRoutes);

const notificationService = require('./services/notificationService');

// Email service status endpoint
app.get('/api/email/status', (req, res) => {
  const status = notificationService.getEmailStatus();
  res.json({
    ...status,
    message: status.enabled
      ? 'Email service is operational'
      : status.configured
        ? 'Email service configured but currently disabled due to errors'
        : 'Email service not configured - using real-time and browser notifications only'
  });
});

// Email service reset endpoint (for admin use)
app.post('/api/email/reset', async (req, res) => {
  try {
    await notificationService.resetEmailService();
    const status = notificationService.getEmailStatus();
    res.json({
      success: true,
      message: 'Email service reset attempted',
      status
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: "*" } });

io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('join', (userId) => {
    socket.join(userId);
    // Track user as active
    notificationService.setUserActive(userId, socket.id);
    console.log(`✅ User ${userId} joined room and marked as active (socket: ${socket.id})`);
  });

  socket.on('userActivity', (userId) => {
    // Update user activity timestamp
    notificationService.updateUserActivity(userId);
  });

  socket.on('privateMessage', async (data) => {
    try {
      console.log(`💬 Processing private message from ${data.senderId} to ${data.receiverId}`);

      const chat = new Chat({
        sender: data.senderId,
        receiver: data.receiverId,
        message: data.message,
      });
      await chat.save();

      // Populate sender and receiver info
      await chat.populate('sender', 'username nickname email');
      await chat.populate('receiver', 'username nickname email');

      console.log(`📤 Sending message to receiver room: ${data.receiverId}`);
      console.log(`📤 Sending message to sender room: ${data.senderId}`);

      // Send to receiver
      io.to(data.receiverId).emit('privateMessage', chat);

      // Also send back to sender for confirmation (optional)
      io.to(data.senderId).emit('privateMessage', chat);

      // Handle notifications for the receiver
      console.log(`🔔 Triggering notification for receiver: ${data.receiverId}`);
      await notificationService.handleChatMessageNotification(
        io,
        data.senderId,
        data.receiverId,
        data.message
      );

    } catch (error) {
      console.error('❌ Error saving message:', error);
    }
  });

  socket.on('message', (msg) => {
    io.emit('message', msg);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    // Find and mark user as inactive
    for (const [userId, userData] of notificationService.activeUsers.entries()) {
      if (userData.socketId === socket.id) {
        notificationService.setUserInactive(userId);
        console.log(`User ${userId} marked as inactive`);
        break;
      }
    }
  });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on ${PORT}`));
