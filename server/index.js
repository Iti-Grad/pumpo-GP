import dns from 'dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);

import { createServer } from 'http';
import { createApp } from './app.js';
import { initSocket } from './config/socket.js';
import { connectDB } from './config/db.js';
import { User } from './models/User.model.js';
import { startScheduler } from './utils/scheduler.js';

const startServer = async () => {
  const PORT = process.env.PORT || 4000;
  const app = createApp();

  // Connect to MongoDB
  await connectDB();

  // The database refuses a second coach, but it cannot add that rule while several exist
  await User.init().catch((err) => {
    console.error('❌ User rules could not be applied. If this database still holds several coaches from before version 1.3, run "npm run seed" again on a test database.', err.message);
  });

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
