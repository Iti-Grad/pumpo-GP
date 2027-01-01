import './config/env.js';
import fs from 'fs';
import path from 'path';
import express from 'express';
import compression from 'compression';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import passport from 'passport';
import configurePassport from './config/passport.js';
import middleware from 'i18next-http-middleware';
import i18n from './i18n.js';
import { errorHandler } from './middleware/error.middleware.js';
import { sanitizeMiddleware } from "./middleware/security.middleware.js";

// Route imports
import authRouter from './routes/user/auth.routes.js';
import userRouter from './routes/user/user.routes.js';
import paymentRouter from './routes/payment/payment.route.js';
import { getPackageOffer } from './controllers/payment.controller.js';
import { optionalAuth } from './middleware/auth.middleware.js';
import workoutRouter from './routes/fitness/workout.routes.js';
import nutritionRouter from './routes/fitness/nutrition.routes.js';
import coachRouter from './routes/coach/coach.routes.js';
import scoreRouter from './routes/fitness/score.routes.js';
import notificationRouter from './routes/notification.routes.js';
import progressRouter from './routes/fitness/progress.routes.js';
import checkinRouter from './routes/fitness/checkin.routes.js';
import analyticsRouter from './routes/analysis/analytics.routes.js';
import analysisRouter from './routes/analysis.routes.js';
import recommendationRouter from './routes/recommendation.routes.js';
import { generationRouter as planAdjustmentGenerationRouter, approvalRouter as planAdjustmentApprovalRouter } from './routes/planAdjustment.routes.js';

const WEBSITE = path.resolve(import.meta.dirname, '../client/dist');

/**
 * Builds the Express app without connecting to the database or opening a port,
 * so tests can run the real middleware and routes.
 */
export const createApp = ({ website = WEBSITE } = {}) => {
  const app = express();

  // Behind a hosting proxy, req.ip is the proxy's address unless we trust it, which
  // makes all visitors share one rate limit. Set too high, clients can fake their IP.
  const defaultProxyHops = process.env.NODE_ENV === 'production' ? 1 : 0;
  app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS || defaultProxyHops));

  app.use(express.json({ limit: '16kb' }));

  app.use(middleware.handle(i18n));
  // 1. Global Middleware
  // Support multiple origins: CORS_ORIGIN or CLIENT_URL may be comma-separated
  const allowedOrigins = (process.env.CORS_ORIGIN || process.env.CLIENT_URL || '')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);

  app.use(cors({
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
    credentials: true,
  }));
  app.use(helmet({ // Security headers
    contentSecurityPolicy: {
      directives: {
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'], // photos come from the file storage
        ...(process.env.NODE_ENV !== 'production' && { upgradeInsecureRequests: null }),
      },
    },
  }));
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
    max: 1000, // a page makes 3 to 5 requests, and a whole gym can share one address
    message: 'Too many requests from this IP, please try again after 15 minutes',
    skip: () => process.env.NODE_ENV !== 'production',
  });
  app.use('/api', limiter);

  // 2. Routes
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', userRouter);

  app.get('/api/v1/packages', optionalAuth, getPackageOffer);
  app.use('/api/v1/payments', paymentRouter);
  app.use('/api/v1/workout', workoutRouter);
  app.use('/api/v1/nutrition', nutritionRouter);
  app.use('/api/v1/coach', coachRouter);
  app.use('/api/v1/scores', scoreRouter);
  app.use('/api/v1/notifications', notificationRouter);
  app.use('/api/v1/progress', progressRouter);
  app.use('/api/v1/checkin', checkinRouter);
  app.use('/api/v1/analytics', analyticsRouter);
  app.use('/api/v1/analysis', analysisRouter);
  app.use('/api/v1/analysis', recommendationRouter);
  app.use('/api/v1/analysis', planAdjustmentGenerationRouter);
  app.use('/api/v1/plan-adjustments', planAdjustmentApprovalRouter);

  // Health Check
  app.get(['/health', '/api/health'], (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is healthy' });
  });

  // The website, when it has been built next to the server (see the Dockerfile)
  const page = path.join(website, 'index.html');
  if (fs.existsSync(page)) {
    app.use('/assets', express.static(path.join(website, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
    app.use(express.static(website, { index: false }));
    // Every other address is a page of the website. It is never cached, so a new version is seen at once
    app.get(/^\/(?!api(\/|$)|socket\.io)/, (req, res) => {
      res.set('Cache-Control', 'no-cache').sendFile(page);
    });
  }

  // 4. 404 Handler
  app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
  });

  // 5. Error Handling
  app.use(errorHandler);

  return app;
};
