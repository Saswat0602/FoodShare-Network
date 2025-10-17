/**
 * Request Types for NestJS Controllers
 * 
 * Provides type-safe request interfaces for authenticated endpoints
 */

import { Request } from 'express';

/**
 * User payload from JWT token
 */
export interface JwtPayload {
  id: string;
  email: string;
  role: string;
  userType?: string;
  iat?: number;
  exp?: number;
}

/**
 * Authenticated request with user from JWT
 */
export interface AuthenticatedRequest extends Request {
  user: JwtPayload;
}

/**
 * Request with optional user (for endpoints that work with or without auth)
 */
export interface OptionalAuthRequest extends Request {
  user?: JwtPayload;
}

