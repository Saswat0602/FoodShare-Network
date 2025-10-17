import { NextRequest, NextResponse } from 'next/server';

/**
 * Attempt to refresh token using refresh token
 */
export async function attemptTokenRefresh(request: NextRequest): Promise<{
  success: boolean;
  newAccessToken?: string;
  error?: string;
}> {
  try {
    const refreshToken = request.cookies.get('refreshToken')?.value;
    
    if (!refreshToken) {
      return {
        success: false,
        error: 'No refresh token found'
      };
    }

    // Call the backend refresh token endpoint
    const refreshUrl = new URL('/api/v1/auth/refresh', request.nextUrl.origin);
    
    const response = await fetch(refreshUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return {
        success: false,
        error: `Refresh failed with status: ${response.status}`
      };
    }

    const data = await response.json();
    
    if (data.accessToken) {
      return {
        success: true,
        newAccessToken: data.accessToken
      };
    }

    return {
      success: false,
      error: 'No access token in refresh response'
    };

  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown refresh error'
    };
  }
}

/**
 * Create response with new tokens set as cookies
 */
export function createResponseWithTokens(
  response: NextResponse,
  accessToken: string,
  refreshToken?: string,
  maxAge: number = 15 * 60 // 15 minutes for access token
): NextResponse {
  // Set access token as httpOnly cookie
  response.cookies.set('accessToken', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: maxAge,
    path: '/'
  });

  // Set refresh token if provided
  if (refreshToken) {
    response.cookies.set('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/'
    });
  }

  return response;
}

/**
 * Clear authentication cookies
 */
export function clearAuthCookies(response: NextResponse): NextResponse {
  response.cookies.delete('accessToken');
  response.cookies.delete('refreshToken');
  return response;
}

/**
 * Enhanced authentication with automatic token refresh
 */
export async function authenticateWithRefresh(
  request: NextRequest
): Promise<{
  isAuthenticated: boolean;
  user?: {
    id: string;
    email: string;
    role: string;
  };
  needsTokenRefresh?: boolean;
  error?: string;
}> {
  // Import here to avoid circular dependencies
  const { validateAuthToken } = await import('./jwt-utils');
  
  // First, try to validate the current token
  const authResult = await validateAuthToken(request);
  
  if (authResult.isAuthenticated) {
    return authResult;
  }

  // If authentication failed and it's a token expiry issue, try to refresh
  if (authResult.error === 'Token expired' || authResult.error === 'No token found') {
    const refreshResult = await attemptTokenRefresh(request);
    
    if (refreshResult.success && refreshResult.newAccessToken) {
      // Create a new request with the fresh token to validate
      const newRequest = new Request(request.url, {
        method: request.method,
        headers: {
          ...Object.fromEntries(request.headers.entries()),
          'Authorization': `Bearer ${refreshResult.newAccessToken}`
        }
      });

      // Validate the new token
      const newAuthResult = await validateAuthToken(newRequest as NextRequest);
      
      if (newAuthResult.isAuthenticated) {
        return {
          ...newAuthResult,
          needsTokenRefresh: true
        };
      }
    }
  }

  return authResult;
}
