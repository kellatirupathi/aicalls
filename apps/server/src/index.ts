// ===========================================
// Server Entry Point
// ===========================================

import { getConfig, isDevelopment } from '@voice-screening/config';
import app from './app';
import { startWebSocketServer } from './websocket';
import { initializeQueues } from './queues';
import { initializeDatabase } from './db';
import logger from './utils/logger';

const config = getConfig();

// ===========================================
// Main Server Function
// ===========================================

async function main() {
  try {
    // Initialize Database
    logger.info('Initializing database connection...');
    await initializeDatabase();
    logger.info('Database connected successfully');

    // Initialize Queues
    logger.info('Initializing job queues...');
    await initializeQueues();
    logger.info('Job queues initialized');

    // Start HTTP Server
    const port = config.PORT || 3000;
    const server = app.listen(port, () => {
      logger.info(`Server is running on port ${port}`);
      logger.info(`Environment: ${config.NODE_ENV}`);
      logger.info(`Server URL: ${config.SERVER_URL}`);
      logger.info(`App URL: ${config.APP_URL}`);
    });

    // Start WebSocket Server
    logger.info('Starting WebSocket server...');
    startWebSocketServer(server);
    logger.info('WebSocket server started');

    // Handle Graceful Shutdown
    process.on('SIGTERM', () => {
      logger.info('SIGTERM received. Shutting down gracefully...');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      logger.info('SIGINT received. Shutting down gracefully...');
      server.close(() => {
        logger.info('Server closed');
        process.exit(0);
      });
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// ===========================================
// Run Server
// ===========================================

if (require.main === module) {
  main();
}

export default main;
