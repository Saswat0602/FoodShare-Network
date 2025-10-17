import { jwtVerify } from 'jose';
import { NextRequest } from 'next/server';
import { UserRole } from '../../types/auth';

export interface JWTPayload {
  sub: string; // User ID
  email: string;
  role: UserRole;
  iat: number; // Issued at
  exp: number; // Expires at
  tokenType: 'access' | 'refresh';
}

export interface AuthResult {
  isValid: boolean;
  payload?: JWTPayload;
  error?: string;
}

/**
 * Get JWT secret from environment variables
 */
function getJWTSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'dev-jwt-secret-change-in-production';
  return new TextEncoder().encode(secret);
}

/**
 * Verify JWT token and extract payload
 */
export async function verifyJWT(token: string): Promise<AuthResult> {
  try {
    const secret = getJWTSecret();
    const { payload } = await jwtVerify(token, secret);
    
    // Validate required fields
    if (!payload.sub || !payload.email || !payload.role || !payload.exp) {
      return {
        isValid: false,
        error: 'Invalid token payload'
      };
    }

    // Check if token is expired
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) {
      return {
        isValid: false,
        error: 'Token expired'
      };
    }

    return {
      isValid: true,
      payload: {
        sub: payload.sub as string,
        email: payload.email as string,
        role: payload.role as UserRole,
        iat: payload.iat as number,
        exp: payload.exp as number,
        tokenType: (payload.tokenType as 'access' | 'refresh') || 'access'
      }
    };
  } catch (error) {
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Token verification failed'
    };
  }
}

/**
 * Extract token from request headers or cookies
 */
export function extractTokenFromRequest(request: NextRequest): string | null {
  // First, try to get token from Authorization header
  const authHeader = request.headers.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7);
  }

  // Then, try to get token from cookies
  const tokenFromCookie = request.cookies.get('accessToken')?.value;
  if (tokenFromCookie) {
    return tokenFromCookie;
  }

  // Finally, try to get refresh token from cookies
  const refreshTokenFromCookie = request.cookies.get('refreshToken')?.value;
  if (refreshTokenFromCookie) {
    return refreshTokenFromCookie;
  }

  return null;
}

/**
 * Check if user has required role
 */
export function hasRequiredRole(userRole: UserRole, requiredRoles: UserRole[]): boolean {
  return requiredRoles.includes(userRole);
}

/**
 * Check if user is admin
 */
export function isAdmin(userRole: UserRole): boolean {
  return userRole === 'ADMIN';
}

/**
 * Check if user is donor
 */
export function isDonor(userRole: UserRole): boolean {
  return userRole === 'DONOR' || userRole === 'BOTH';
}

/**
 * Check if user is recipient
 */
export function isRecipient(userRole: UserRole): boolean {
  return userRole === 'RECIPIENT' || userRole === 'BOTH';
}

/**
 * Check if user is volunteer
 */
export function isVolunteer(userRole: UserRole): boolean {
  return userRole === 'VOLUNTEER';
}

/**
 * Validate token and return user info
 */
export async function validateAuthToken(request: NextRequest): Promise<{
  isAuthenticated: boolean;
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
  error?: string;
}> {
  const token = extractTokenFromRequest(request);
  
  if (!token) {
    return {
      isAuthenticated: false,
      error: 'No token found'
    };
  }

  const result = await verifyJWT(token);
  
  if (!result.isValid || !result.payload) {
    return {
      isAuthenticated: false,
      error: result.error || 'Invalid token'
    };
  }

  // Only accept access tokens for authentication
  if (result.payload.tokenType === 'refresh') {
    return {
      isAuthenticated: false,
      error: 'Refresh token cannot be used for authentication'
    };
  }

  return {
    isAuthenticated: true,
    user: {
      id: result.payload.sub,
      email: result.payload.email,
      role: result.payload.role
    }
  };
}
