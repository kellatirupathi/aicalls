// ===========================================
// Validation Utilities
// ===========================================

import { z, ZodSchema, ZodError } from 'zod';
import { ERROR_CODES } from '@voice-screening/shared';
import logger from './logger';

// ===========================================
// Validation Error Type
// ===========================================

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// ===========================================
// Common Schemas
// ===========================================

// UUID Schema
export const UUIDSchema = z.string().uuid({ message: 'Invalid UUID format' });

// Email Schema
export const EmailSchema = z.string().email({ message: 'Invalid email format' });

// Phone Number Schema (E.164 format)
export const PhoneNumberSchema = z.string()
  .min(10, { message: 'Phone number must be at least 10 digits' })
  .max(15, { message: 'Phone number must be at most 15 digits' })
  .regex(/^\+?[1-9]\d{1,14}$/, { message: 'Phone number must be in E.164 format (e.g., +919876543210)' });

// Password Schema
export const PasswordSchema = z.string()
  .min(8, { message: 'Password must be at least 8 characters' })
  .max(128, { message: 'Password must be at most 128 characters' })
  .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
  .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
  .regex(/[0-9]/, { message: 'Password must contain at least one number' })
  .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' });

// Pagination Schema
export const PaginationSchema = z.object({
  page: z.coerce.number().min(1, { message: 'Page must be at least 1' }).default(1),
  limit: z.coerce.number().min(1, { message: 'Limit must be at least 1' }).max(100, { message: 'Limit must be at most 100' }).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

// Date Range Schema
export const DateRangeSchema = z.object({
  start: z.string().datetime({ message: 'Invalid start date format' }).optional(),
  end: z.string().datetime({ message: 'Invalid end date format' }).optional(),
});

// ===========================================
// Validation Functions
// ===========================================

/**
 * Validates data against a Zod schema
 */
export function validate<T>(schema: ZodSchema<T>, data: unknown): ValidationResult & { data?: T } {
  try {
    const parsedData = schema.parse(data);
    return { valid: true, errors: [], data: parsedData };
  } catch (error) {
    if (error instanceof ZodError) {
      const errors: ValidationError[] = error.errors.map((err) => ({
        field: err.path.join('.'),
        message: err.message,
        code: 'VALIDATION_ERROR',
      }));
      
      logger.warn('Validation failed:', { errors, data });
      return { valid: false, errors };
    }
    
    logger.error('Unexpected validation error:', error);
    return {
      valid: false,
      errors: [
        {
          field: 'unknown',
          message: 'An unexpected validation error occurred',
          code: ERROR_CODES.VALIDATION_ERROR,
        },
      ],
    };
  }
}

/**
 * Validates and throws on failure
 */
export function validateOrThrow<T>(schema: ZodSchema<T>, data: unknown): T {
  const result = validate(schema, data);
  if (!result.valid) {
    const error = new Error('Validation failed');
    (error as any).code = ERROR_CODES.VALIDATION_ERROR;
    (error as any).errors = result.errors;
    throw error;
  }
  return result.data!;
}

/**
 * Creates a validation middleware for Express
 */
export function createValidationMiddleware<T>(schema: ZodSchema<T>) {
  return (req: any, res: any, next: any) => {
    try {
      // Validate based on request method
      let data: unknown;
      
      if (req.method === 'GET') {
        data = { ...req.query, ...req.params };
      } else {
        data = { ...req.body, ...req.params, ...req.query };
      }
      
      const result = validate(schema, data);
      
      if (!result.valid) {
        return res.status(400).json({
          success: false,
          error: {
            code: ERROR_CODES.VALIDATION_ERROR,
            message: 'Validation failed',
            details: result.errors,
          },
        });
      }
      
      // Attach validated data to request
      req.validatedData = result.data;
      next();
    } catch (error) {
      logger.error('Validation middleware error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: ERROR_CODES.INTERNAL_ERROR,
          message: 'Internal server error during validation',
        },
      });
    }
  };
}

// ===========================================
// Common Validation Schemas
// ===========================================

// ID Parameter Schema
export const IdParamSchema = z.object({
  id: UUIDSchema,
});

// Organization ID Parameter Schema
export const OrganizationIdParamSchema = z.object({
  organizationId: UUIDSchema,
});

// ===========================================
// Export
// ===========================================

export {
  z,
  ZodSchema,
  ZodError,
};

export default {
  validate,
  validateOrThrow,
  createValidationMiddleware,
  UUIDSchema,
  EmailSchema,
  PhoneNumberSchema,
  PasswordSchema,
  PaginationSchema,
  DateRangeSchema,
  IdParamSchema,
  OrganizationIdParamSchema,
};
