import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { CustomError, createErrorResponse } from '../errors/custom-errors';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorResponse: any;

    // Handle different types of exceptions
    if (exception instanceof CustomError) {
      // Custom application errors
      status = exception.getStatus();
      errorResponse = createErrorResponse(exception, request.url);
    } else if (exception instanceof HttpException) {
      // NestJS HTTP exceptions
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      errorResponse = {
        message:
          typeof exceptionResponse === 'string'
            ? exceptionResponse
            : (exceptionResponse as any).message || exception.message,
        code: 'HTTP_EXCEPTION',
        details:
          typeof exceptionResponse === 'object' ? exceptionResponse : undefined,
        timestamp: new Date().toISOString(),
        context: request.url,
      };
    } else if (exception instanceof Error) {
      // Generic JavaScript errors
      errorResponse = {
        message: exception.message || 'Internal server error',
        code: 'INTERNAL_ERROR',
        details:
          process.env.NODE_ENV === 'development' ? exception.stack : undefined,
        timestamp: new Date().toISOString(),
        context: request.url,
      };
    } else {
      // Unknown errors
      errorResponse = {
        message: 'An unexpected error occurred',
        code: 'UNKNOWN_ERROR',
        details:
          process.env.NODE_ENV === 'development'
            ? String(exception)
            : undefined,
        timestamp: new Date().toISOString(),
        context: request.url,
      };
    }

    // Log the error
    this.logger.error(`Exception occurred: ${errorResponse.message}`, {
      url: request.url,
      method: request.method,
      statusCode: status,
      errorCode: errorResponse.code,
      userAgent: request.get('User-Agent'),
      ip: request.ip,
      userId: (request as any).user?.id,
      stack: exception instanceof Error ? exception.stack : undefined,
    });

    // Send the error response
    response.status(status).json(errorResponse);
  }
}
