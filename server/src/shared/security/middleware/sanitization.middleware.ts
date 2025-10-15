import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { SanitizationUtil } from '../utils/sanitization.util';

/**
 * Global sanitization middleware
 * Sanitizes all incoming request data (body, query, params)
 */
@Injectable()
export class SanitizationMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Sanitize request body
    if (req.body && typeof req.body === 'object') {
      req.body = SanitizationUtil.sanitizeObject(req.body);
    }

    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
      req.query = SanitizationUtil.sanitizeObject(req.query as any) as any;
    }

    // Sanitize URL parameters
    if (req.params && typeof req.params === 'object') {
      req.params = SanitizationUtil.sanitizeObject(req.params);
    }

    next();
  }
}

