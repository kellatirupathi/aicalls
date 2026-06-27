// ===========================================
// Express Application Setup
// ===========================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { getConfig } from '@voice-screening/config';
import logger from './utils/logger';
import errorHandler from './middleware/errorHandler';
import notFoundHandler from './middleware/notFoundHandler';

// Import Routes
import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import agentRoutes from './routes/agents';
import campaignRoutes from './routes/campaigns';
import batchRoutes from './routes/batches';
import callRoutes from './routes/calls';
import numberRoutes from './routes/numbers';
import settingsRoutes from './routes/settings';
import webhookRoutes from './routes/webhooks';

const config = getConfig();

// ===========================================
// Create Express App
// ===========================================

const app = express();

// ===========================================
// Security Middleware
// ===========================================

// Helmet for security headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS Configuration
const corsOptions = {
  origin: config.CORS_ORIGIN?.split(',') || ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

app.use(cors(corsOptions));

// Rate Limiting
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      success: false,
      error: {
        code: 'TOO_MANY_REQUESTS',
        message: 'Too many requests, please try again later.',
      },
    });
  },
});

app.use(limiter);

// ===========================================
// Request Parsing
// ===========================================

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ===========================================
// Request Logging
// ===========================================

app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
    });
  });
  
  next();
});

// ===========================================
// Health Check Endpoint
// ===========================================

app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV,
    version: '1.0.0',
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: config.NODE_ENV,
    version: '1.0.0',
  });
});

// ===========================================
// API Routes
// ===========================================

// Authentication Routes
app.use('/api/auth', authRoutes);

// Dashboard Routes
app.use('/api/dashboard', dashboardRoutes);

// Agent Routes
app.use('/api/agents', agentRoutes);

// Campaign Routes
app.use('/api/campaigns', campaignRoutes);

// Batch Routes
app.use('/api/batches', batchRoutes);

// Call Routes
app.use('/api/calls', callRoutes);

// Number Routes
app.use('/api/numbers', numberRoutes);

// Settings Routes
app.use('/api/settings', settingsRoutes);

// Webhook Routes
app.use('/api/webhooks', webhookRoutes);

// ===========================================
// Error Handling
// ===========================================

// 404 Handler
app.use(notFoundHandler);

// Error Handler
app.use(errorHandler);

// ===========================================
// Export App
// ===========================================

export default app;
