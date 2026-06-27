// ===========================================
// Database Connection and Configuration
// ===========================================

import mongoose from 'mongoose';
import { getConfig } from '@voice-screening/config';
import logger from '../utils/logger';

const config = getConfig();

// ===========================================
// Database Connection
// ===========================================

let connection: mongoose.Connection | null = null;

export async function initializeDatabase(): Promise<mongoose.Connection> {
  if (connection && connection.readyState === 1) {
    logger.debug('Database already connected');
    return connection;
  }

  try {
    logger.info('Connecting to MongoDB...');
    
    const options: mongoose.ConnectOptions = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      retryWrites: true,
      w: 'majority',
    };

    connection = await mongoose.connect(config.DATABASE_URL, options);
    
    // Connection Events
    connection.on('connected', () => {
      logger.info('MongoDB connected successfully');
    });

    connection.on('error', (error) => {
      logger.error('MongoDB connection error:', error);
    });

    connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    connection.on('reconnected', () => {
      logger.info('MongoDB reconnected');
    });

    logger.info('Database connection established');
    return connection;

  } catch (error) {
    logger.error('Failed to connect to MongoDB:', error);
    throw error;
  }
}

// ===========================================
// Get Database Connection
// ===========================================

export function getDatabaseConnection(): mongoose.Connection {
  if (!connection) {
    throw new Error('Database not connected. Call initializeDatabase() first.');
  }
  return connection;
}

// ===========================================
// Close Database Connection
// ===========================================

export async function closeDatabaseConnection(): Promise<void> {
  if (connection) {
    await connection.close();
    connection = null;
    logger.info('Database connection closed');
  }
}

// ===========================================
// Database Health Check
// ===========================================

export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    if (!connection) {
      await initializeDatabase();
    }
    
    // Simple ping command
    await connection.db.command({ ping: 1 });
    return true;
  } catch (error) {
    logger.error('Database health check failed:', error);
    return false;
  }
}

// ===========================================
// Export
// ===========================================

export { mongoose };
export default {
  initializeDatabase,
  getDatabaseConnection,
  closeDatabaseConnection,
  checkDatabaseHealth,
};
