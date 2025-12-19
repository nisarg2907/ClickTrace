import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { eventRoutes } from './routes/events.js';
import { sessionRoutes } from './routes/sessions.js';
import { heatmapRoutes } from './routes/heatmap.js';
import { trackerRoutes } from './routes/tracker.js';

dotenv.config();

const app: Express = express();
const PORT: number = parseInt(process.env.PORT || '3001', 10);
const MONGODB_URI: string = process.env.MONGODB_URI || 'mongodb://localhost:27017/trackflow';
const CORS_ORIGIN: string = process.env.CORS_ORIGIN || 'http://localhost:5173';

// Middleware - CORS for all origins (tracker script can be embedded anywhere)
app.use(cors({ origin: '*' }));

// Handle raw body for sendBeacon requests (events route)
app.use('/api/events', express.raw({ type: '*/*' }));

// Standard JSON parser for other routes
app.use(express.json());

// Routes
app.use('/api/events', eventRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/heatmap', heatmapRoutes);
app.use('/', trackerRoutes); // Serve tracker script

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Connect to MongoDB
const connectToMongoDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB at', MONGODB_URI);
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    console.log('💡 Make sure MongoDB is running. Start it with: docker-compose up -d');
    return false;
  }
};

// Start server
const startServer = async () => {
  const connected = await connectToMongoDB();
  if (!connected) {
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`📡 Tracker script: http://localhost:${PORT}/tracker.browser.js`);
    console.log(`📝 API endpoints:`);
    console.log(`   POST /api/events - Track events`);
    console.log(`   GET /api/sessions - List sessions`);
    console.log(`   GET /api/heatmap?url=<pageUrl> - Get heatmap data`);
    console.log(`\n💡 To start tracking:`);
    console.log(`   1. Build tracker: turbo run build --filter=tracker`);
    console.log(`   2. Open packages/tracker/example.html in your browser`);
    console.log(`   3. Or embed the tracker script on any page`);
  });
};

startServer();

