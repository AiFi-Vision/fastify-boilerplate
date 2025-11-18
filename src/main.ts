// src/main.ts
import fastify from 'fastify';
import formbody from '@fastify/formbody';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import mongoose from 'mongoose';

import loadConfig from './config/env.config';
import { connectDB } from './config/db';

import userRouter from './routes/user.router';
import postRouter from './routes/post.router';
import journalRouter from './routes/journal.router';
import accountRouter from './routes/account.router';
import eventsRouter from './routes/events.router';

// src/main.ts
import { Outbox } from './models/Outbox';

import { startOutboxProcessor } from './services/outbox.processor';

// Load environment variables
loadConfig();

const port = Number(process.env.API_PORT) || 5001;
const host = process.env.API_HOST || '0.0.0.0';

const startServer = async () => {
  // Fastify instance with proper pino-pretty logger
  const server = fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport: {
        target: 'pino-pretty',
        options: { colorize: true },
      },
    },
  });

  try {
    await connectDB();
    server.log.info('MongoDB connected successfully');
  } catch (err) {
    server.log.error('Failed to connect to MongoDB');
    process.exit(1);
  }

  // Register Fastify plugins
  server.register(formbody);
  server.register(cors);
  server.register(helmet);

  // Register routes
  server.register(userRouter, { prefix: '/api/user' });
  server.register(postRouter, { prefix: '/api/post' });
  server.register(journalRouter, { prefix: '/api/journal' });
  server.register(accountRouter, { prefix: '/api/accounts' });
  server.register(eventsRouter, { prefix: '/api/events' });

  // Root route
  server.get('/', (_req, reply) => {
    reply.status(200).send({ message: 'Welcome to mini-game ledger!' });
  });

  // Health check route
  server.get('/health', async (_req, reply) => {
  try {
    const dbConnected = mongoose.connection.readyState === 1; // 1 = connected
    const outboxQueue = await Outbox.countDocuments({ status: 'pending' });
    const pendingRetries = await Outbox.countDocuments({ status: 'retry' });

    return reply.status(200).send({
      dbConnected,
      outboxQueue,
      pendingRetries,
    });
  } catch (err) {
    server.log.error(err);
    return reply.status(500).send({ dbConnected: false, outboxQueue: 0, pendingRetries: 0 });
  }
});

  // Global error handler
  server.setErrorHandler((error, _req, reply) => {
    server.log.error(error);
    reply.status(500).send({ error: 'Something went wrong' });
  });

  // Start Fastify server
  try {
    await server.listen({ port, host });
    server.log.info(`Server listening at http://${host}:${port}`);
  } catch (err) {
    server.log.error('Failed to start server');
    process.exit(1);
  }

  // Start background outbox processor
  startOutboxProcessor();
};

// Run server
startServer();
