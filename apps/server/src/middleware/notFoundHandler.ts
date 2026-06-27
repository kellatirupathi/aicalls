// ===========================================
// 404 Not Found Handler
// ===========================================

import { Request, Response, NextFunction } from 'express';
import { ERROR_CODES, HTTP_STATUS } from '@voice-screening/shared';

function notFoundHandler(req: Request, res: Response, next: NextFunction) {
  res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    error: {
      code: ERROR_CODES.NOT_FOUND,
      message: `Resource not found: ${req.originalUrl}`,
    },
  });
}

export default notFoundHandler;
