import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { validateAuthToken } from './lib/auth/jwt-utils';
import { authenticateWithRefresh, createResponseWithTokens } from './lib/auth/token-refresh';
import { 
  isPublicRoute, 
  requiresAuthentication, 
  hasRouteAccess, 
  getDefaultRedirectForRole,
  getRequiredRoles 
} from './lib/auth/route-config';
import { UserRole } from './types/auth';

// Logging utility for middleware
function logMiddleware(message: string, data?: any) {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[Middleware] ${message}`, data || '');
  }
}

// Error logging utility
function logError(message: string, error?: any) {
  console.error(`[Middleware Error] ${message}`, error || '');
}

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  
  logMiddleware(`Processing request: ${request.method} ${pathname}`);

  try {
    // Skip middleware for API routes, static files, and other Next.js internals
    if (
      pathname.startsWith('/api/') ||
      pathname.startsWith('/_next/') ||
      pathname.startsWith('/favicon.ico') ||
      pathname.startsWith('/robots.txt') ||
      pathname.startsWith('/sitemap.xml') ||
      pathname.includes('.') // Static files
    ) {
      logMiddleware(`Skipping middleware for: ${pathname}`);
      return NextResponse.next();
    }

    // Check if route is public
    if (isPublicRoute(pathname)) {
      logMiddleware(`Public route accessed: ${pathname}`);
      
      // For authenticated users trying to access auth pages, redirect to dashboard
      const authResult = await authenticateWithRefresh(request);
      if (authResult.isAuthenticated && authResult.user) {
        // Skip redirect for home page
        if (pathname === '/') {
          return NextResponse.next();
        }
        
        // Redirect authenticated users away from auth pages
        if (pathname.startsWith('/auth/')) {
          const redirectTo = getDefaultRedirectForRole(authResult.user.role as UserRole);
          logMiddleware(`Redirecting authenticated user from ${pathname} to ${redirectTo}`);
          return NextResponse.redirect(new URL(redirectTo, request.url));
        }
      }
      
      return NextResponse.next();
    }

    // Check if route requires authentication
    if (!requiresAuthentication(pathname)) {
      logMiddleware(`Route doesn't require auth: ${pathname}`);
      return NextResponse.next();
    }

    // Validate authentication token with automatic refresh
    logMiddleware(`Validating authentication for: ${pathname}`);
    const authResult = await authenticateWithRefresh(request);
    
    if (!authResult.isAuthenticated) {
      logMiddleware(`Authentication failed for ${pathname}: ${authResult.error}`);
      
      // Redirect to login with return URL
      const loginUrl = new URL('/auth/login', request.url);
      loginUrl.searchParams.set('returnTo', pathname);
      
      return NextResponse.redirect(loginUrl);
    }

    // Check role-based access
    const user = authResult.user!;
    const requiredRoles = getRequiredRoles(pathname);
    
    if (requiredRoles && !hasRouteAccess(user.role as UserRole, pathname)) {
      logMiddleware(`Access denied for user ${user.id} (role: ${user.role}) to ${pathname}. Required roles: ${requiredRoles.join(', ')}`);
      
      // Redirect to appropriate dashboard based on user role
      const redirectTo = getDefaultRedirectForRole(user.role as UserRole);
      
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }

    // Add user information to request headers for use in API routes
    let response = NextResponse.next();
    
    // If token was refreshed, set new cookies
    if (authResult.needsTokenRefresh) {
      // Get the new token from the request (it would be in the Authorization header)
      const newToken = request.headers.get('authorization')?.replace('Bearer ', '');
      if (newToken) {
        response = createResponseWithTokens(response, newToken);
        logMiddleware(`Token refreshed and set for user ${user.id}`);
      }
    }
    
    // Add user info to headers (for API routes to access)
    response.headers.set('x-user-id', user.id);
    response.headers.set('x-user-email', user.email);
    response.headers.set('x-user-role', user.role);
    
    logMiddleware(`Access granted for user ${user.id} (role: ${user.role}) to ${pathname}`);
    
    return response;

  } catch (error) {
    logError(`Unexpected error in middleware for ${pathname}`, error);
    
    // On error, redirect to login to be safe
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('error', 'middleware_error');
    loginUrl.searchParams.set('returnTo', pathname);
    
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
