// ===========================================
// Global Error Handler Middleware
// ===========================================

import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ERROR_CODES, HTTP_STATUS } from '@voice-screening/shared';
import logger from '../utils/logger';

// ===========================================
// Error Types
// ===========================================

interface AppError extends Error {
  code?: string;
  statusCode?: number;
  errors?: any[];
  details?: Record<string, any>;
}

// ===========================================
// Error Handler
// ===========================================

function errorHandler(
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction
) {
  // Log the error
  logger.error('Error occurred:', {
    error: error.message,
    code: error.code,
    stack: error.stack,
    path: req.path,
    method: req.method,
    body: req.body,
    params: req.params,
    query: req.query,
  });

  // Handle different error types
  let statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let errorCode = error.code || ERROR_CODES.INTERNAL_ERROR;
  let message = error.message || 'An unexpected error occurred';
  let errors = error.errors;
  let details = error.details;

  // Zod Validation Error
  if (error instanceof ZodError) {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    errorCode = ERROR_CODES.VALIDATION_ERROR;
    message = 'Validation failed';
    errors = error.errors.map((err) => ({
      field: err.path.join('.'),
      message: err.message,
      code: ERROR_CODES.VALIDATION_ERROR,
    }));
  }

  // JWT Errors
  if (error.name === 'JsonWebTokenError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    errorCode = ERROR_CODES.INVALID_CREDENTIALS;
    message = 'Invalid authentication token';
  }

  if (error.name === 'TokenExpiredError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    errorCode = ERROR_CODES.TOKEN_EXPIRED;
    message = 'Authentication token expired';
  }

  // MongoDB Errors
  if (error.name === 'CastError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    errorCode = ERROR_CODES.VALIDATION_ERROR;
    message = 'Invalid data format';
  }

  if (error.name === 'ValidationError') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    errorCode = ERROR_CODES.VALIDATION_ERROR;
    message = 'Data validation failed';
    errors = Object.values((error as any).errors).map((err: any) => ({
      field: err.path,
      message: err.message,
      code: ERROR_CODES.VALIDATION_ERROR,
    }));
  }

  // Duplicate Key Error
  if ((error as any).code === 11000) {
    statusCode = HTTP_STATUS.CONFLICT;
    errorCode = ERROR_CODES.VALIDATION_ERROR;
    message = 'Resource already exists';
    const field = Object.keys((error as any).keyPattern || {})[0];
    if (field) {
      message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`;
    }
  }

  // Not Found Error
  if (error.name === 'NotFoundError' || errorCode === ERROR_CODES.NOT_FOUND) {
    statusCode = HTTP_STATUS.NOT_FOUND;
    message = message || 'Resource not found';
  }

  // Forbidden Error
  if (errorCode === ERROR_CODES.FORBIDDEN) {
    statusCode = HTTP_STATUS.FORBIDDEN;
    message = message || 'Access forbidden';
  }

  // Unauthorized Error
  if (errorCode === ERROR_CODES.UNAUTHORIZED) {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = message || 'Unauthorized access';
  }

  // Conflict Error
  if (errorCode === ERROR_CODES.VALIDATION_ERROR && statusCode === HTTP_STATUS.CONFLICT) {
    // Already handled above
  }

  // Send error response
  const response = {
    success: false,
    error: {
      code: errorCode,
      message: message,
    },
  };

  // Include errors array if present
  if (errors && errors.length > 0) {
    (response.error as any).errors = errors;
  }

  // Include details if present
  if (details) {
    (response.error as any).details = details;
  }

  // Special handling for production
  if (process.env.NODE_ENV === 'production') {
    // Don't expose stack traces in production
    delete (response.error as any).stack;
  } else {
    // Include stack trace in development
    if (error.stack) {
      (response.error as any).stack = error.stack.split('\n');
    }
  }

  res.status(statusCode).json(response);
}

// ===========================================
// 404 Not Found Handler
// ===========================================

function notFoundHandler(req: Request, res: Response, next: NextFunction) {
  const error = new Error(`Not Found - ${req.originalUrl}`) as AppError;
  error.code = ERROR_CODES.NOT_FOUND;
  error.statusCode = HTTP_STATUS.NOT_FOUND;
  next(error);
}

// ===========================================
// Export
// ===========================================

export { errorHandler as default, notFoundHandler, AppError };
