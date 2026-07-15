import http from 'http';
import { Server } from 'socket.io';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, validateEnv } from './config/env.js';
import { logger } from './utils/logger.js';
import { initializeSocket } from './sockets/chat.js';

// Validate environment variables
try {
  validateEnv();
} catch (error) {
  logger.error('Environment validation failed:', error.message);
  process.exit(1);
}

const server = http.createServer(app);

// Initialize Socket.io for real-time chat.
const io = new Server(server, {
  cors: { origin: env.SOCKET_CORS, credentials: true },
});
initializeSocket(io);

async function startServer() {
  try {
    await connectDB();
    
    server.listen(env.PORT, () => {
      logger.info(`✓ Server running on http://localhost:${env.PORT}`);
      logger.info(`✓ Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Shutting down gracefully...');
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});

process.on('SIGTERM', async () => {
  logger.info('Shutting down gracefully...');
  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
});

startServer();
