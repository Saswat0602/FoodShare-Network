import { UserRole } from '../../types/auth';

export interface RouteConfig {
  path: string;
  requiresAuth: boolean;
  allowedRoles?: UserRole[];
  redirectTo?: string;
  description?: string;
}

export interface RouteProtection {
  public: RouteConfig[];
  protected: RouteConfig[];
  admin: RouteConfig[];
  donor: RouteConfig[];
  recipient: RouteConfig[];
  volunteer: RouteConfig[];
}

/**
 * Comprehensive route protection configuration
 */
export const routeProtection: RouteProtection = {
  // Public routes - accessible without authentication
  public: [
    {
      path: '/',
      requiresAuth: false,
      description: 'Home page'
    },
    {
      path: '/auth/login',
      requiresAuth: false,
      description: 'Login page'
    },
    {
      path: '/auth/register',
      requiresAuth: false,
      description: 'Registration page'
    },
    {
      path: '/auth/forgot-password',
      requiresAuth: false,
      description: 'Forgot password page'
    },
    {
      path: '/auth/reset-password',
      requiresAuth: false,
      description: 'Reset password page'
    },
    {
      path: '/about',
      requiresAuth: false,
      description: 'About page'
    },
    {
      path: '/contact',
      requiresAuth: false,
      description: 'Contact page'
    },
    {
      path: '/privacy',
      requiresAuth: false,
      description: 'Privacy policy'
    },
    {
      path: '/terms',
      requiresAuth: false,
      description: 'Terms of service'
    },
    {
      path: '/faq',
      requiresAuth: false,
      description: 'FAQ page'
    },
    {
      path: '/how-it-works',
      requiresAuth: false,
      description: 'How it works page'
    },
    {
      path: '/donations/public',
      requiresAuth: false,
      description: 'Public donations view'
    }
  ],

  // Protected routes - require authentication
  protected: [
    {
      path: '/dashboard',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'Main dashboard'
    },
    {
      path: '/profile',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'User profile'
    },
    {
      path: '/profile/edit',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'Edit profile'
    },
    {
      path: '/settings',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'User settings'
    },
    {
      path: '/notifications',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'Notifications'
    },
    {
      path: '/donations',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'Donations list'
    },
    {
      path: '/donations/create',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'BOTH', 'ADMIN'],
      description: 'Create donation'
    },
    {
      path: '/claims',
      requiresAuth: true,
      allowedRoles: ['RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'Claims list'
    },
    {
      path: '/volunteer',
      requiresAuth: true,
      allowedRoles: ['VOLUNTEER', 'BOTH', 'ADMIN'],
      description: 'Volunteer dashboard'
    },
    {
      path: '/volunteer/opportunities',
      requiresAuth: true,
      allowedRoles: ['VOLUNTEER', 'BOTH', 'ADMIN'],
      description: 'Volunteer opportunities'
    },
    {
      path: '/gamification',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'Gamification features'
    },
    {
      path: '/analytics',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'RECIPIENT', 'BOTH', 'VOLUNTEER', 'ADMIN'],
      description: 'User analytics'
    }
  ],

  // Admin-only routes
  admin: [
    {
      path: '/admin',
      requiresAuth: true,
      allowedRoles: ['ADMIN'],
      description: 'Admin dashboard'
    },
    {
      path: '/admin/users',
      requiresAuth: true,
      allowedRoles: ['ADMIN'],
      description: 'User management'
    },
    {
      path: '/admin/donations',
      requiresAuth: true,
      allowedRoles: ['ADMIN'],
      description: 'Donation management'
    },
    {
      path: '/admin/claims',
      requiresAuth: true,
      allowedRoles: ['ADMIN'],
      description: 'Claims management'
    },
    {
      path: '/admin/analytics',
      requiresAuth: true,
      allowedRoles: ['ADMIN'],
      description: 'Admin analytics'
    },
    {
      path: '/admin/settings',
      requiresAuth: true,
      allowedRoles: ['ADMIN'],
      description: 'Admin settings'
    },
    {
      path: '/admin/reports',
      requiresAuth: true,
      allowedRoles: ['ADMIN'],
      description: 'Admin reports'
    },
    {
      path: '/admin/moderation',
      requiresAuth: true,
      allowedRoles: ['ADMIN'],
      description: 'Content moderation'
    }
  ],

  // Donor-specific routes
  donor: [
    {
      path: '/donor/dashboard',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'BOTH', 'ADMIN'],
      description: 'Donor dashboard'
    },
    {
      path: '/donor/statistics',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'BOTH', 'ADMIN'],
      description: 'Donor statistics'
    },
    {
      path: '/donor/impact',
      requiresAuth: true,
      allowedRoles: ['DONOR', 'BOTH', 'ADMIN'],
      description: 'Donor impact'
    }
  ],

  // Recipient-specific routes
  recipient: [
    {
      path: '/recipient/dashboard',
      requiresAuth: true,
      allowedRoles: ['RECIPIENT', 'BOTH', 'ADMIN'],
      description: 'Recipient dashboard'
    },
    {
      path: '/recipient/statistics',
      requiresAuth: true,
      allowedRoles: ['RECIPIENT', 'BOTH', 'ADMIN'],
      description: 'Recipient statistics'
    },
    {
      path: '/recipient/history',
      requiresAuth: true,
      allowedRoles: ['RECIPIENT', 'BOTH', 'ADMIN'],
      description: 'Recipient history'
    }
  ],

  // Volunteer-specific routes
  volunteer: [
    {
      path: '/volunteer/dashboard',
      requiresAuth: true,
      allowedRoles: ['VOLUNTEER', 'ADMIN'],
      description: 'Volunteer dashboard'
    },
    {
      path: '/volunteer/statistics',
      requiresAuth: true,
      allowedRoles: ['VOLUNTEER', 'ADMIN'],
      description: 'Volunteer statistics'
    },
    {
      path: '/volunteer/schedule',
      requiresAuth: true,
      allowedRoles: ['VOLUNTEER', 'ADMIN'],
      description: 'Volunteer schedule'
    }
  ]
};

/**
 * Get all route configurations as a flat array
 */
export function getAllRoutes(): RouteConfig[] {
  return [
    ...routeProtection.public,
    ...routeProtection.protected,
    ...routeProtection.admin,
    ...routeProtection.donor,
    ...routeProtection.recipient,
    ...routeProtection.volunteer
  ];
}

/**
 * Check if a path is public
 */
export function isPublicRoute(pathname: string): boolean {
  return routeProtection.public.some(route => route.path === pathname);
}

/**
 * Check if a path requires authentication
 */
export function requiresAuthentication(pathname: string): boolean {
  const allRoutes = getAllRoutes();
  const route = allRoutes.find(r => r.path === pathname);
  return route ? route.requiresAuth : false;
}

/**
 * Get required roles for a path
 */
export function getRequiredRoles(pathname: string): UserRole[] | null {
  const allRoutes = getAllRoutes();
  const route = allRoutes.find(r => r.path === pathname);
  return route?.allowedRoles || null;
}

/**
 * Get redirect destination for a route
 */
export function getRedirectDestination(pathname: string): string | null {
  const allRoutes = getAllRoutes();
  const route = allRoutes.find(r => r.path === pathname);
  return route?.redirectTo || null;
}

/**
 * Check if user has access to a specific route
 */
export function hasRouteAccess(userRole: UserRole, pathname: string): boolean {
  const requiredRoles = getRequiredRoles(pathname);
  
  // If no specific roles required, allow access
  if (!requiredRoles) {
    return true;
  }

  return requiredRoles.includes(userRole);
}

/**
 * Get default redirect based on user role
 */
export function getDefaultRedirectForRole(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '/admin';
    case 'DONOR':
      return '/donor/dashboard';
    case 'RECIPIENT':
      return '/recipient/dashboard';
    case 'VOLUNTEER':
      return '/volunteer/dashboard';
    case 'BOTH':
      return '/dashboard';
    default:
      return '/dashboard';
  }
}
