import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware for Next.js
 * Restored to fix Vercel routing 404 errors.
 * Note: You may see a "middleware file convention is deprecated" warning.
 * This is expected and safe for Next.js 16 to ensure site availability.
 */
export function middleware(request: NextRequest) {
    // Pass through all requests
    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico, sitemap.xml, robots.txt
         */
        '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
    ],
};
