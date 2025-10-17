import { Logger } from '@nestjs/common';
import { ErrorHandlerUtil } from '../utils/error-handler.util';

/**
 * Decorator to wrap service methods with automatic error handling
 * 
 * Usage:
 * @HandleErrors('UserService.createUser')
 * async createUser(data: CreateUserDto) {
 *   // your code here
 * }
 */
export function HandleErrors(context?: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    const contextName = context || `${target.constructor.name}.${propertyKey}`;

    descriptor.value = async function (...args: any[]) {
      try {
        return await originalMethod.apply(this, args);
      } catch (error: unknown) {
        ErrorHandlerUtil.handleError(error, contextName);
        throw error; // Re-throw after logging
      }
    };

    return descriptor;
  };
}

/**
 * Decorator to handle Prisma-specific errors
 * 
 * Usage:
 * @HandlePrismaErrors('UserService.findUser')
 * async findUser(id: string) {
 *   return this.prisma.user.findUnique({ where: { id } });
 * }
 */
export function HandlePrismaErrors(context?: string) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    const contextName = context || `${target.constructor.name}.${propertyKey}`;

    descriptor.value = async function (...args: any[]) {
      return await ErrorHandlerUtil.withPrismaErrorHandling(
        () => originalMethod.apply(this, args),
        contextName,
      );
    };

    return descriptor;
  };
}

/**
 * Decorator to retry operations with exponential backoff
 * 
 * Usage:
 * @RetryWithBackoff(3, 1000, 'ExternalAPI.fetchData')
 * async fetchExternalData() {
 *   // your code here
 * }
 */
export function RetryWithBackoff(
  maxRetries: number = 3,
  baseDelay: number = 1000,
  context?: string,
) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    const contextName = context || `${target.constructor.name}.${propertyKey}`;

    descriptor.value = async function (...args: any[]) {
      return await ErrorHandlerUtil.retryWithBackoff(
        () => originalMethod.apply(this, args),
        maxRetries,
        baseDelay,
        contextName,
      );
    };

    return descriptor;
  };
}

/**
 * Decorator to log method execution time and errors
 * 
 * Usage:
 * @LogExecution('UserService.expensiveOperation')
 * async expensiveOperation() {
 *   // your code here
 * }
 */
export function LogExecution(context?: string) {
  const logger = new Logger('ExecutionLogger');

  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;
    const contextName = context || `${target.constructor.name}.${propertyKey}`;

    descriptor.value = async function (...args: any[]) {
      const startTime = Date.now();
      logger.log(`[${contextName}] Starting execution...`);

      try {
        const result = await originalMethod.apply(this, args);
        const duration = Date.now() - startTime;
        logger.log(`[${contextName}] Completed in ${duration}ms`);
        return result;
      } catch (error: unknown) {
        const duration = Date.now() - startTime;
        logger.error(
          `[${contextName}] Failed after ${duration}ms: ${error instanceof Error ? error.message : String(error)}`,
        );
        throw error;
      }
    };

    return descriptor;
  };
}

