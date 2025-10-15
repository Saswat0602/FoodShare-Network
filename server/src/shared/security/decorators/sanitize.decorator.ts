import { Transform } from 'class-transformer';
import { SanitizationUtil } from '../utils/sanitization.util';

/**
 * Decorator to sanitize string properties in DTOs
 * Usage: @Sanitize() on DTO properties
 */
export function Sanitize() {
  return Transform(({ value }) => {
    if (typeof value === 'string') {
      return SanitizationUtil.sanitizeString(value);
    }
    return value;
  });
}

/**
 * Decorator to strip all HTML from string properties
 * Usage: @StripHtml() on DTO properties
 */
export function StripHtml() {
  return Transform(({ value }) => {
    if (typeof value === 'string') {
      return SanitizationUtil.stripHtml(value);
    }
    return value;
  });
}

/**
 * Decorator to sanitize HTML content (allows safe tags)
 * Usage: @SanitizeHtml() on DTO properties
 */
export function SanitizeHtml() {
  return Transform(({ value }) => {
    if (typeof value === 'string') {
      return SanitizationUtil.sanitizeHtml(value);
    }
    return value;
  });
}

/**
 * Decorator to sanitize email addresses
 * Usage: @SanitizeEmail() on DTO properties
 */
export function SanitizeEmail() {
  return Transform(({ value }) => {
    if (typeof value === 'string') {
      return SanitizationUtil.sanitizeEmail(value);
    }
    return value;
  });
}

/**
 * Decorator to sanitize URLs
 * Usage: @SanitizeUrl() on DTO properties
 */
export function SanitizeUrl() {
  return Transform(({ value }) => {
    if (typeof value === 'string') {
      return SanitizationUtil.sanitizeUrl(value);
    }
    return value;
  });
}

/**
 * Decorator to sanitize filenames
 * Usage: @SanitizeFilename() on DTO properties
 */
export function SanitizeFilename() {
  return Transform(({ value }) => {
    if (typeof value === 'string') {
      return SanitizationUtil.sanitizeFilename(value);
    }
    return value;
  });
}

