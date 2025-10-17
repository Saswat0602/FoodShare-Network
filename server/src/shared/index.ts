/**
 * Shared Module Exports
 * Centralized exports for the entire shared directory
 */

// Base Classes
export * from './base/base.service';

// Decorators
export * from './decorators/error-handler.decorator';
export * from './security/decorators/sanitize.decorator';

// Errors
export * from './errors/custom-errors';

// Filters
export * from './filters/global-exception.filter';

// Guards
// Add your guards here if needed

// Middleware
export * from './security/middleware/sanitization.middleware';

// Utilities
export * from './utils/error-handler.util';
export * from './utils/image-processor.util';
export * from './security/utils/sanitization.util';

// Database
export * from './database/prisma.service';
export * from './database/database.module';

/**
 * Usage:
 * 
 * import {
 *   BaseService,
 *   HandleErrors,
 *   ErrorHandlerUtil,
 *   ValidationError,
 *   PrismaService
 * } from '@/shared';
 */

