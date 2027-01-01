import { requireSettings } from './config/env.js';
import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import { createServer } from 'http';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { initSocket } from './config/socket.js';
import { connectDB } from './config/db.js';
import { User } from './models/User.model.js';
import { Subscription } from './models/Subscription.model.js';
import Payment from './models/Payment.model.js';
import { Exercise } from './models/Exercise.model.js';
import { NutritionPlan } from './models/NutritionPlan.model.js';
import { WorkoutPlan } from './models/WorkoutPlan.model.js';
import { CoachAccountService } from './services/coachAccount.service.js';
import { startScheduler } from './utils/scheduler.js';

const startServer = async () => {
  requireSettings();
  const PORT = process.env.PORT || 4000;
  const app = createApp();

  // Connect to MongoDB
  await connectDB();

  // Rules that the database itself enforces: one coach, one subscription per client, each receipt used once,
  // one draft and one active plan of each kind per client, and each exercise once in the library
  for (const model of [User, Subscription, Payment, WorkoutPlan, NutritionPlan, Exercise]) {
    await model.init().catch((err) => {
      console.error(`❌ The rules for ${model.modelName} could not be applied. A test database from before version 1.5 needs "npm run seed" again.`, err.message);
    });
  }
  const { setName } = await mongoose.connection.db.admin().command({ hello: 1 });
  if (!setName) {
    console.warn('⚠️  This database is not a replica set, so subscriptions cannot be activated and plans cannot be published. See MONGODB_URI in server/.env.example.');
  }

  await CoachAccountService.createFromSettings();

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
