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

    // Sanitize query parameters (readonly, so modify in place)
    if (req.query && typeof req.query === 'object') {
      const sanitizedQuery = SanitizationUtil.sanitizeObject(req.query as any);
      Object.keys(sanitizedQuery).forEach((key) => {
        (req.query as any)[key] = sanitizedQuery[key];
      });
    }

    // Sanitize URL parameters
    if (req.params && typeof req.params === 'object') {
      req.params = SanitizationUtil.sanitizeObject(req.params);
    }

    next();
  }
}

