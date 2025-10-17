/**
 * Shared Utilities Index
 * Centralized exports for easy imports
 */

// Error Handling
export * from './error-handler.util';

// Sanitization
export * from '../security/utils/sanitization.util';

// Image Processing
export * from './image-processor.util';

// Filter Utilities
export * from './filter-utils';

/**
 * Usage:
 * 
 * import { ErrorHandlerUtil, SanitizationUtil, ImageProcessorUtil } from '@shared/utils';
 * 
 * or
 * 
 * import { ErrorHandlerUtil } from '@shared/utils/error-handler.util';
 */

