import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import session from 'express-session';
import passport from 'passport';
import configurePassport from './config/passport.js';

import { connectDB } from './config/db.js';
import i18n from './i18n.js';
import middleware from 'i18next-http-middleware';
import { errorHandler } from './middleware/ErrorMiddleware.js';

// Route imports
import authRouter from './routes/auth.routes.js';
import userRouter from './routes/user.routes.js';
import paymentRouter from './routes/paymentRoute.js';

dotenv.config();

const startServer = async () => {
  const app = express();
  app.use(middleware.handle(i18n));
  const PORT = process.env.PORT || 4000;

  // Connect to MongoDB
  await connectDB();

  // 1. Global Middleware
  app.use(helmet()); // Security headers
  app.use(morgan('dev')); // Logging
  app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }));
  app.use(express.json({ limit: '16kb' }));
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
  // app.use(mongoSanitize()); // Removed due to Express 5 compatibility issues

  // Rate Limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again after 15 minutes',
  });
  app.use('/api', limiter);

  // 2. Apollo Server Setup
  const server = new ApolloServer({
    typeDefs: `#graphql
      type Query {
        hello: String
      }
    `,
    resolvers: {
      Query: {
        hello: () => 'Hello from Pumpo API!',
      },
    },
  });

  await server.start();

  // 3. Routes
  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/users', userRouter);
  app.use('/api/v1/payments', paymentRouter);

  // GraphQL Endpoint
  app.use(
    '/graphql',
    express.json(),
    expressMiddleware(server, {
      context: async ({ req, res }) => ({ req, res, t: req.t }),
    })
  );

  // Health Check
  app.get('/health', (req, res) => {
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

  app.listen(PORT, () => {
    console.log(`🚀 Server ready at http://localhost:${PORT}`);
    console.log(`📊 GraphQL Playground: http://localhost:${PORT}/graphql`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
