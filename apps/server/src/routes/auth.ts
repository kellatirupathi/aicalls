// ===========================================
// Authentication Routes
// ===========================================

import express from 'express';
import { body, validationResult } from 'express-validator';
import { getConfig } from '@voice-screening/config';
import { ERROR_CODES, HTTP_STATUS } from '@voice-screening/shared';
import logger from '../utils/logger';
import { generateToken } from '../middleware/auth';
import Organization from '../db/models/Organization';
import User from '../db/models/User';

const router = express.Router();
const config = getConfig();

// ===========================================
// Register Route
// ===========================================

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').trim().isEmail().withMessage('Invalid email format'),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
    body('organizationName').trim().notEmpty().withMessage('Organization name is required'),
  ],
  async (req, res) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Validation failed',
            details: errors.array(),
          },
        });
      }

      const { name, email, password, organizationName } = req.body;

      // Check if user already exists
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(HTTP_STATUS.CONFLICT).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'User with this email already exists',
          },
        });
      }

      // Create organization
      const organization = new Organization({
        name: organizationName,
        slug: organizationName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
        ownerUserId: '', // Will be set after user creation
      });
      
      await organization.save();

      // Create user
      const user = new User({
        organizationId: organization._id,
        name,
        email,
        passwordHash: password,
        role: 'admin',
        isActive: true,
      });

      await user.save();

      // Update organization with owner user ID
      organization.ownerUserId = user._id;
      await organization.save();

      // Generate token
      const token = generateToken({
        id: user._id,
        organizationId: user.organizationId,
        email: user.email,
        role: user.role,
      });

      logger.info('User registered successfully:', { userId: user._id, email });

      res.status(HTTP_STATUS.CREATED).json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          organizationId: user.organizationId,
        },
      });
    } catch (error) {
      logger.error('Registration failed:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: {
          code: ERROR_CODES.INTERNAL_ERROR,
          message: 'Registration failed',
        },
      });
    }
  }
);

// ===========================================
// Login Route
// ===========================================

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Invalid email format'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Validation failed',
            details: errors.array(),
          },
        });
      }

      const { email, password } = req.body;

      // Find user
      const user = await User.findByEmail(email);
      
      if (!user) {
        logger.warn('Login attempt with non-existent email:', { email });
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: {
            code: ERROR_CODES.INVALID_CREDENTIALS,
            message: 'Invalid email or password',
          },
        });
      }

      // Check if user is active
      if (!user.isActive) {
        logger.warn('Login attempt with inactive user:', { userId: user._id, email });
        return res.status(HTTP_STATUS.FORBIDDEN).json({
          success: false,
          error: {
            code: ERROR_CODES.FORBIDDEN,
            message: 'User account is inactive',
          },
        });
      }

      // Compare passwords
      const isPasswordValid = await user.comparePassword(password);
      
      if (!isPasswordValid) {
        logger.warn('Login attempt with invalid password:', { userId: user._id, email });
        return res.status(HTTP_STATUS.UNAUTHORIZED).json({
          success: false,
          error: {
            code: ERROR_CODES.INVALID_CREDENTIALS,
            message: 'Invalid email or password',
          },
        });
      }

      // Generate token
      const token = generateToken({
        id: user._id,
        organizationId: user.organizationId,
        email: user.email,
        role: user.role,
      });

      logger.info('User logged in successfully:', { userId: user._id, email });

      res.json({
        success: true,
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          organizationId: user.organizationId,
        },
      });
    } catch (error) {
      logger.error('Login failed:', error);
      res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: {
          code: ERROR_CODES.INTERNAL_ERROR,
          message: 'Login failed',
        },
      });
    }
  }
);

// ===========================================
// Logout Route
// ===========================================

router.post('/logout', (req, res) => {
  // In JWT-based auth, logout is handled client-side by removing the token
  // This endpoint is here for consistency and potential future use
  logger.info('User logged out');
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

// ===========================================
// Get Current User Route
// ===========================================

router.get('/me', async (req, res) => {
  try {
    // Get user from request (set by authenticate middleware)
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        error: {
          code: ERROR_CODES.UNAUTHORIZED,
          message: 'Authentication required',
        },
      });
    }

    // Find user in database
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({
        success: false,
        error: {
          code: ERROR_CODES.NOT_FOUND,
          message: 'User not found',
        },
      });
    }

    // Find organization
    const organization = await Organization.findById(user.organizationId);

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        organizationId: user.organizationId,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
      organization: organization ? {
        id: organization._id,
        name: organization.name,
        slug: organization.slug,
      } : null,
    });
  } catch (error) {
    logger.error('Failed to get current user:', error);
    res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      error: {
        code: ERROR_CODES.INTERNAL_ERROR,
        message: 'Failed to get current user',
      },
    });
  }
});

// ===========================================
// Export Router
// ===========================================

export default router;
