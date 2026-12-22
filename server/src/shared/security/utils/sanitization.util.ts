import DOMPurify from 'isomorphic-dompurify';

/**
 * Comprehensive input sanitization utilities
 * Protects against XSS, SQL injection, and other malicious inputs
 */

export class SanitizationUtil {
  /**
   * Sanitize HTML content - removes dangerous tags and attributes
   */
  static sanitizeHtml(dirty: string): string {
    if (!dirty || typeof dirty !== 'string') {
      return dirty;
    }

    return DOMPurify.sanitize(dirty, {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li'],
      ALLOWED_ATTR: [],
      KEEP_CONTENT: true,
    });
  }

  /**
   * Strip all HTML tags - for plain text fields
   */
  static stripHtml(dirty: string): string {
    if (!dirty || typeof dirty !== 'string') {
      return dirty;
    }

    return DOMPurify.sanitize(dirty, {
      ALLOWED_TAGS: [],
      KEEP_CONTENT: true,
    });
  }

  /**
   * Sanitize string - removes potential XSS vectors
   */
  static sanitizeString(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    // Remove null bytes
    let sanitized = input.replace(/\0/g, '');

    // Remove potential script injections
    sanitized = sanitized
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+\s*=/gi, '');

    // Trim whitespace
    sanitized = sanitized.trim();

    return sanitized;
  }

  /**
   * Sanitize object - recursively sanitizes all string properties
   */
  static sanitizeObject<T extends object>(obj: T): T {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    const sanitized = { ...obj };

    for (const key in sanitized) {
      const value = sanitized[key];

      if (typeof value === 'string') {
        sanitized[key] = this.sanitizeString(value) as any;
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map((item) =>
          typeof item === 'string'
            ? this.sanitizeString(item)
            : typeof item === 'object'
              ? this.sanitizeObject(item)
              : item,
        ) as any;
      } else if (typeof value === 'object' && value !== null) {
        sanitized[key] = this.sanitizeObject(value) as any;
      }
    }

    return sanitized;
  }

  /**
   * Sanitize email - basic email sanitization
   */
  static sanitizeEmail(email: string): string {
    if (!email || typeof email !== 'string') {
      return email;
    }

    return email.toLowerCase().trim();
  }

  /**
   * Sanitize URL - ensure safe URLs
   */
  static sanitizeUrl(url: string): string {
    if (!url || typeof url !== 'string') {
      return url;
    }

    // Only allow http, https, and mailto protocols
    const safeProtocols = ['http:', 'https:', 'mailto:'];
    try {
      const urlObj = new URL(url);
      if (!safeProtocols.includes(urlObj.protocol)) {
        return '';
      }
      return url;
    } catch {
      return '';
    }
  }

  /**
   * Sanitize filename - prevent path traversal
   */
  static sanitizeFilename(filename: string): string {
    if (!filename || typeof filename !== 'string') {
      return filename;
    }

    // Remove path traversal attempts
    // eslint-disable-next-line no-useless-escape
    let sanitized = filename.replace(/\.\./g, '').replace(/[\/\\]/g, '');

    // Remove dangerous characters
    sanitized = sanitized.replace(/[^\w\s.-]/g, '');

    // Limit length
    return sanitized.slice(0, 255);
  }

  /**
   * Sanitize SQL-like inputs - basic SQL injection prevention
   */
  static sanitizeSqlInput(input: string): string {
    if (!input || typeof input !== 'string') {
      return input;
    }

    // Remove common SQL injection patterns
    const dangerous = [
      /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|EXECUTE)\b)/gi,
      /--/g,
      /;/g,
      /\/\*/g,
      /\*\//g,
      /xp_/gi,
      /sp_/gi,
    ];

    let sanitized = input;
    dangerous.forEach((pattern) => {
      sanitized = sanitized.replace(pattern, '');
    });

    return sanitized.trim();
  }

  /**
   * Sanitize number - ensure it's a safe number
   */
  static sanitizeNumber(input: any): number | null {
    const num = Number(input);
    if (isNaN(num) || !isFinite(num)) {
      return null;
    }
    return num;
  }

  /**
   * Sanitize boolean - ensure it's a boolean
   */
  static sanitizeBoolean(input: any): boolean {
    return Boolean(input);
  }

  /**
   * Escape special characters for safe output
   */
  static escapeHtml(unsafe: string): string {
    if (!unsafe || typeof unsafe !== 'string') {
      return unsafe;
    }

    return unsafe
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Validate and sanitize JSON - prevent JSON injection
   */
  static sanitizeJson(input: string): any {
    if (!input || typeof input !== 'string') {
      return null;
    }

    try {
      const parsed = JSON.parse(input);
      return this.sanitizeObject(parsed);
    } catch {
      return null;
    }
  }
}
