// ===========================================
// Authentication Middleware
// ===========================================

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { getConfig } from '@voice-screening/config';
import { ERROR_CODES, HTTP_STATUS, UserRole } from '@voice-screening/shared';
import logger from '../utils/logger';

const config = getConfig();

// ===========================================
// JWT Token Types
// ===========================================

interface JwtPayload {
  userId: string;
  organizationId: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

// ===========================================
// Authentication Middleware
// ===========================================

/**
 * Authenticates the user using JWT token
 */
export function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication token required',
        },
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!token) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication token required',
        },
      });
    }

    // Verify token
    const payload = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
    
    // Attach user to request
    req.user = {
      id: payload.userId,
      organizationId: payload.organizationId,
      email: payload.email,
      role: payload.role,
    };
    
    logger.debug('User authenticated:', {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
    });
    
    next();
  } catch (error) {
    logger.error('Authentication failed:', error);
    
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.TOKEN_EXPIRED,
          message: 'Authentication token expired',
        },
      });
    }

    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.INVALID_CREDENTIALS,
          message: 'Invalid authentication token',
        },
      });
    }

    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      error: {
        code: ERROR_CODES.UNAUTHORIZED,
        message: 'Authentication failed',
      },
    });
  }
}

// ===========================================
// Authorization Middleware
// ===========================================

/**
 * Checks if user has required role
 */
export function authorize(requiredRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication required',
        },
      });
    }

    if (!requiredRoles.includes(req.user.role)) {
      logger.warn('Authorization failed - insufficient permissions:', {
        userId: req.user.id,
        role: req.user.role,
        requiredRoles,
      });
      
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.FORBIDDEN,
          message: 'Insufficient permissions',
        },
      });
    }

    next();
  };
}

// ===========================================
// Organization Middleware
// ===========================================

/**
 * Ensures user belongs to the specified organization
 */
export function checkOrganization(organizationIdParam: string = 'organizationId') {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication required',
        },
      });
    }

    const paramId = req.params[organizationIdParam];
    
    if (paramId && paramId !== req.user.organizationId) {
      logger.warn('Organization access denied:', {
        userId: req.user.id,
        userOrgId: req.user.organizationId,
        requestedOrgId: paramId,
      });
      
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        error: {
          code: ERROR_CODES.FORBIDDEN,
          message: 'Access to this organization denied',
        },
      });
    }

    next();
  };
}

// ===========================================
// Generate JWT Token
// ===========================================

/**
 * Generates JWT token for user
 */
export function generateToken(user: {
  id: string;
  organizationId: string;
  email: string;
  role: UserRole;
}): string {
  const payload: JwtPayload = {
    userId: user.id,
    organizationId: user.organizationId,
    email: user.email,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
  };

  return jwt.sign(payload, config.JWT_SECRET);
}

// ===========================================
// Export
// ===========================================

export {
  JwtPayload,
};

export default {
  authenticate,
  authorize,
  checkOrganization,
  generateToken,
};
