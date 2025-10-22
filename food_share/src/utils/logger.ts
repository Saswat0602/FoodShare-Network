/**
 * Logger Utility
 * Provides consistent logging across the app
 * Automatically disabled in production for performance and security
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  data?: any;
  timestamp: string;
  context?: string;
}

class Logger {
  private enabled: boolean;
  private logToConsole: boolean;

  constructor() {
    // Only enable in development, but reduce verbosity
    this.enabled = __DEV__;
    this.logToConsole = __DEV__;
  }

  /**
   * Debug level - detailed information for debugging
   * Only shows in development
   */
  debug(message: string, data?: any, context?: string) {
    if (this.enabled) {
      this.log('debug', message, data, context);
    }
  }

  /**
   * Info level - general informational messages
   */
  info(message: string, data?: any, context?: string) {
    if (this.enabled) {
      this.log('info', message, data, context);
    }
  }

  /**
   * Warning level - something unexpected but not critical
   */
  warn(message: string, data?: any, context?: string) {
    // Always log warnings, even in production
    this.log('warn', message, data, context);
  }

  /**
   * Error level - something went wrong
   * Always logged, even in production
   */
  error(message: string, error?: any, context?: string) {
    // Always log errors
    this.log('error', message, error, context);
    
    // In production, send to error tracking service
    if (!__DEV__) {
      this.sendToErrorTracking(message, error, context);
    }
  }

  /**
   * Log method - formats and outputs log entries
   */
  private log(level: LogLevel, message: string, data?: any, context?: string) {
    const entry: LogEntry = {
      level,
      message,
      data,
      timestamp: new Date().toISOString(),
      context,
    };

    if (!this.logToConsole) {
      return;
    }

    // Format output for better readability
    const prefix = this.getPrefix(level);
    const contextStr = context ? `[${context}]` : '';
    
    switch (level) {
      case 'debug':
        console.log(`${prefix}${contextStr}`, message, data || '');
        break;
      case 'info':
        console.info(`${prefix}${contextStr}`, message, data || '');
        break;
      case 'warn':
        console.warn(`${prefix}${contextStr}`, message, data || '');
        break;
      case 'error':
        console.error(`${prefix}${contextStr}`, message, data || '');
        if (data?.stack) {
          console.error('Stack trace:', data.stack);
        }
        break;
    }
  }

  /**
   * Get emoji prefix for log level
   */
  private getPrefix(level: LogLevel): string {
    switch (level) {
      case 'debug':
        return '🔍 ';
      case 'info':
        return 'ℹ️ ';
      case 'warn':
        return '⚠️ ';
      case 'error':
        return '❌ ';
      default:
        return '';
    }
  }

  /**
   * Send error to tracking service (Sentry, etc.)
   * TODO: Implement when error tracking is set up
   */
  private sendToErrorTracking(message: string, error?: any, context?: string) {
    // Placeholder for error tracking service integration
    // Example: Sentry.captureException(error, { tags: { context } });
  }

  /**
   * Enable/disable logging at runtime
   */
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  /**
   * Check if logging is enabled
   */
  isEnabled(): boolean {
    return this.enabled;
  }
}

// Export singleton instance
export const logger = new Logger();

// Export for testing
export default logger;

