import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import express from 'express';
import { createServer } from 'http';
import compression from 'compression';
import { initSocket } from './config/socket.js';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import passport from 'passport';
import configurePassport from './config/passport.js';
import middleware from 'i18next-http-middleware';
import i18n from './i18n.js';
import { connectDB } from './config/db.js';
import { errorHandler } from './middleware/error.middleware.js';
import { sanitizeMiddleware } from "./middleware/security.middleware.js";
import { startScheduler } from './utils/scheduler.js';

// Route imports
import authRouter from './routes/user/auth.routes.js';
import userRouter from './routes/user/user.routes.js';
import paymentRouter from './routes/payment/payment.route.js';
import { handleStripeWebhook } from './controllers/payment.controller.js';
import workoutRouter from './routes/fitness/workout.routes.js';
import planRouter from './routes/fitness/plan.routes.js';
import nutritionRouter from './routes/fitness/nutrition.routes.js';
import coachRouter from './routes/coach/coach.routes.js';
import knowledgeRouter from './routes/fitness/knowledge.routes.js';
import scoreRouter from './routes/fitness/score.routes.js';
import adminRouter from './routes/admin/admin.routes.js';
import communityRouter from './routes/community/community.routes.js';
import connectionRouter from './routes/connections/connection.routes.js';
import notificationRouter from './routes/notification.routes.js';
import progressRouter from './routes/fitness/progress.routes.js';
import checkinRouter from './routes/fitness/checkin.routes.js';
import analyticsRouter from './routes/analysis/analytics.routes.js';
import analysisRouter from './routes/analysis.routes.js';
import recommendationRouter from './routes/recommendation.routes.js';
import { generationRouter as planAdjustmentGenerationRouter, approvalRouter as planAdjustmentApprovalRouter } from './routes/planAdjustment.routes.js';

dotenv.config();

const startServer = async () => {
  const app = express();
  // Global Middleware - Must be early to capture raw body for Stripe
  app.use(express.json({
    limit: '16kb',
    verify: (req, res, buf) => {
      // Check both url and originalUrl to be safe
      const url = req.originalUrl || req.url || "";
      if (url.includes('webhook')) {
        req.rawBody = buf;
        console.log(`[Stripe Debug] Captured rawBody for: ${url} (${buf.length} bytes)`);
      }
    }
  }));

  app.use(middleware.handle(i18n));
  const PORT = process.env.PORT || 4000;

  // Connect to MongoDB
  await connectDB();

  // 1. Global Middleware
  // Support multiple origins: CORS_ORIGIN or CLIENT_URL may be comma-separated
  const allowedOrigins = (process.env.CORS_ORIGIN || process.env.CLIENT_URL || '')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);

  app.use(cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin) return callback(null, true);

      // If allowedOrigins contains '*' or includes the request origin, allow it
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  }));
  app.use(helmet()); // Security headers
  app.use(compression()); // Gzip responses
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev')); // Logging


  app.use(express.urlencoded({ extended: true, limit: '16kb' }));
  app.use(cookieParser());

  // Passport and Session
  app.use(session({
    secret: process.env.ACCESS_TOKEN_SECRET || 'secret',
    resave: false,
    saveUninitialized: false
  }));
  app.use(passport.initialize());
  app.use(passport.session());
  configurePassport();
  app.use(sanitizeMiddleware);

  // Rate Limiting (skip in development to avoid hitting limits during testing)
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: 'Too many requests from this IP, please try again after 15 minutes',
    skip: () => process.env.NODE_ENV !== 'production',
  });
  app.use('/api', limiter);

  // 2. Routes
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', userRouter);

  // Temporary route for Google Auth testing
  app.get("/auth-success", (req, res) => {
    res.redirect(process.env.CLIENT_URL + "/auth-success");
    //   const token = req.query.token;
    //   res.send(`
    //         <div style="font-family: sans-serif; text-align: center; padding: 50px; background: #f4f7f6; min-height: 100vh;">
    //             <h1 style="color: #4CAF50;">🎉 Google Login Successful!</h1>
    //             <p>Below is your Access Token for testing in Apidog:</p>
    //             <div style="background: #fff; padding: 15px; border-radius: 8px; border: 1px solid #ddd; word-break: break-all; margin: 20px auto; max-width: 600px; font-family: monospace; font-size: 14px;">
    //                 ${token || "No token found in URL"}
    //             </div>
    //             <p style="color: #666;">Copy the token above and use it as a <b>Bearer Token</b> in your requests.</p>
    //         </div>
    //     `);
  });
  app.use('/api/v1/payments', paymentRouter);
  app.use('/api/v1/plans', planRouter);
  app.use('/api/v1/workout', workoutRouter);
  app.use('/api/v1/nutrition', nutritionRouter);
  app.use('/api/v1/coach', coachRouter);
  app.use('/api/v1/knowledge', knowledgeRouter);
  app.use('/api/v1/scores', scoreRouter);
  app.use('/api/v1/admin', adminRouter);
  app.use('/api/v1/notifications', notificationRouter);
  app.use('/api/v1/progress', progressRouter);
  app.use('/api/v1/checkin', checkinRouter);
  app.use('/api/v1/community', communityRouter);
  app.use('/api/v1/connections', connectionRouter);
  app.use('/api/v1/analytics', analyticsRouter);
  app.use('/api/v1/analysis', analysisRouter);
  app.use('/api/v1/analysis', recommendationRouter);
  app.use('/api/v1/analysis', planAdjustmentGenerationRouter);
  app.use('/api/v1/plan-adjustments', planAdjustmentApprovalRouter);

  // Health Check
  app.get(['/health', '/api/health'], (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is healthy' });
  });

  // 4. 404 Handler
  app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
  });

  // 5. Error Handling
  app.use(errorHandler);

  // Initialize unified HTTP server to support both Express and Socket.IO
  const httpServer = createServer(app);
  initSocket(httpServer);

  // Start the background scheduler
  startScheduler();

  httpServer.listen(PORT, () => {
    console.log(`🚀 Server ready at http://localhost:${PORT}`);
  });

  // Graceful shutdown — Railway sends SIGTERM before stopping the container
  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    httpServer.close(async () => {
      console.log('HTTP server closed.');
      try {
        const mongoose = (await import('mongoose')).default;
        await mongoose.connection.close();
        console.log('MongoDB connection closed.');
      } catch (e) {
        console.error('Error closing MongoDB:', e.message);
      }
      process.exit(0);
    });
    // Force exit after 10 seconds if graceful shutdown stalls
    setTimeout(() => process.exit(1), 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT',  () => shutdown('SIGINT'));
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
