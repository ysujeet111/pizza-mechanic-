// src/server.js
require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const cartRoutes = require('./routes/cartRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// --- Middlewares (Security & Parsing) ---
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

// NOTE: Stripe webhook route needs the RAW body, so it registers its own
// express.raw() middleware inside paymentRoutes — that's why paymentRoutes
// is mounted BEFORE the global express.json() parser below.
app.use('/api/payment', paymentRoutes);

app.use(express.json());

// --- Health check ---
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'Pizza Mechanic Backend is Running!' });
});

// --- Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/admin', adminRoutes);

// --- 404 handler ---
app.use((req, res) => {
  res.status(404).json({ error: 'Not Found', message: `Route ${req.originalUrl} does not exist` });
});

// --- Global Error Handler (Production grade) ---
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? null : err.message
  });
});

// --- HTTP server + Socket.io setup (for live order tracking) ---
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.FRONTEND_URL || '*' }
});

io.on('connection', (socket) => {
  console.log('🔥 Client connected:', socket.id);

  socket.on('join_user_room', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io available to controllers via req.app.get('io')
app.set('io', io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`⚙️  Mechanic Server & Socket.io running on port ${PORT}`);
});
