import express from 'express';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';
import i18n from './i18n.js';
import middleware from 'i18next-http-middleware';

dotenv.config();

const startServer = async () => {
  const app = express();
  app.use(middleware.handle(i18n));
  const PORT = process.env.PORT || 4000;

  // Connect to MongoDB
  await connectDB();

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

  app.use(cookieParser());
  app.use(
    '/graphql',
    cors({
      origin: 'http://localhost:5173',
      credentials: true,
    }),
    express.json(),
    expressMiddleware(server, {
      context: async ({ req, res }) => ({ req, res, t: req.t }),
    })
  );

  app.listen(PORT, () => {
    console.log(`🚀 Server ready at http://localhost:${PORT}/graphql`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
