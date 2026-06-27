// ===========================================
// Logger Configuration
// ===========================================

import { getConfig } from '@voice-screening/config';
import winston from 'winston';

const config = getConfig();

// ===========================================
// Logger Configuration
// ===========================================

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
  trace: 4,
};

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  debug: 'blue',
  trace: 'magenta',
};

// Add colors to winston
winston.addColors(colors);

// ===========================================
// Format Configuration
// ===========================================

const format = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.json()
);

const prettyFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.printf((info) => {
    return `${info.timestamp} [${info.level}]: ${info.message}`;
  })
);

// ===========================================
// Transport Configuration
// ===========================================

const transports = [
  // Console transport
  new winston.transports.Console({
    level: config.LOG_LEVEL,
    format: config.LOG_FORMAT === 'pretty' ? prettyFormat : format,
    handleExceptions: true,
    handleRejections: true,
  }),
];

// Add file transport in production
if (config.NODE_ENV === 'production') {
  transports.push(
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: format,
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
      tailable: true,
    }),
    new winston.transports.File({
      filename: 'logs/combined.log',
      level: 'info',
      format: format,
      maxsize: 10 * 1024 * 1024, // 10MB
      maxFiles: 5,
      tailable: true,
    })
  );
}

// ===========================================
// Create Logger
// ===========================================

const logger = winston.createLogger({
  level: config.LOG_LEVEL,
  levels,
  format,
  transports,
  exitOnError: false,
});

// ===========================================
// Stream for Morgan (if needed)
// ===========================================

logger.stream = {
  write: (message: string) => {
    logger.info(message.trim());
  },
};

// ===========================================
// Export Logger
// ===========================================

export default logger;
