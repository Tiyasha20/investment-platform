import dotenv from 'dotenv';
dotenv.config();

import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import adminRoutes from './routes/adminRoutes.js';
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import investmentRoutes from './routes/investmentRoutes.js';
import referralRoutes from './routes/referralRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { startROIScheduler } from './jobs/roiScheduler.js';

const app = express();
const port = process.env.PORT || 5000;

function requiredEnv(name) {
  if (!process.env[name]) {
    throw new Error(`${name} is required`);
  }
}

function allowedOrigins() {
  const origins = process.env.CORS_ORIGINS || process.env.APP_URL || 'http://localhost:5173';
  return origins
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

requiredEnv('MONGODB_URI');
requiredEnv('JWT_SECRET');
requiredEnv('JWT_REFRESH_SECRET');

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      const origins = allowedOrigins();
      if (!origin || origins.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/health', (req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/investments', investmentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/referrals', referralRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

let server;

connectDB()
  .then(() => {
    server = app.listen(port, () => {
      console.log(`API listening on port ${port}`);
      startROIScheduler();
    });
  })
  .catch((error) => {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  });

function shutdown(signal) {
  console.log(`${signal} received, shutting down API`);
  if (!server) process.exit(0);
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default app;
