import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';

// Import routes
import authRoutes from './routes/auth.routes.js';
import tripRoutes from './routes/trip.routes.js';
import expenseRoutes from './routes/expense.routes.js';
import exploreRoutes from './routes/explore.routes.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join-trip', (tripId) => {
    socket.join(`trip-${tripId}`);
    console.log(`User ${socket.id} joined trip ${tripId}`);
  });

  socket.on('leave-trip', (tripId) => {
    socket.leave(`trip-${tripId}`);
    console.log(`User ${socket.id} left trip ${tripId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Make io available to routes
app.set('io', io);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/explore', exploreRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Travel Planner API is running' });
});

// MongoDB connection
const connectDB = async () => {
  try {
    let mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/travel-planner';
    
    // Ensure database name is included for Atlas connections
    if (mongoURI.includes('mongodb+srv://')) {
      const urlParts = mongoURI.split('?');
      const baseUrl = urlParts[0];
      const queryString = urlParts[1] || '';
      
      if (!baseUrl.includes('/travel-planner') && !baseUrl.endsWith('/')) {
        mongoURI = baseUrl + '/travel-planner' + (queryString ? '?' + queryString : '');
      }
    }
    
    await mongoose.connect(mongoURI);
    console.log('MongoDB connected successfully');
    
    // Check if JWT_SECRET is set
    if (!process.env.JWT_SECRET) {
      console.warn('⚠️  WARNING: JWT_SECRET is not set in .env file!');
    }
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

connectDB();

const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export { io };


