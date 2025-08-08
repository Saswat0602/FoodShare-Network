"use client"

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../redux/store';
import { fetchUserWithToken } from '../../redux/slices/authSlice';

// Public routes that don't require authentication
const PUBLIC_ROUTES = ['/', '/auth/login', '/auth/register', '/auth/forgot-password'];

interface AuthWrapperProps {
  children: React.ReactNode;
}

export function AuthWrapper({ children }: AuthWrapperProps) {
  const dispatch = useDispatch<AppDispatch>();
  const router = useRouter();
  const pathname = usePathname();
  
  const { isAuthenticated, isLoading } = useSelector((state: RootState) => state.auth);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check if we have a refresh token in localStorage
        const refreshTokenFromStorage = localStorage.getItem('refreshToken');
        
        if (refreshTokenFromStorage) {
          // Try to fetch user data using refresh token
          const result = await dispatch(fetchUserWithToken(refreshTokenFromStorage));
          
          if (fetchUserWithToken.fulfilled.match(result)) {
            // User data fetched successfully, user is authenticated
            console.log('✅ User data fetched successfully');
          } else {
            // Token refresh failed, clear storage
            localStorage.removeItem('refreshToken');
            console.log('❌ Token refresh failed, clearing storage');
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        localStorage.removeItem('refreshToken');
      } finally {
        setIsInitializing(false);
      }
    };

    initializeAuth();
  }, [dispatch]);

  useEffect(() => {
    if (isInitializing) return;

    const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
    
    if (!isAuthenticated && !isPublicRoute) {
      // User is not authenticated and trying to access a protected route
      router.push('/auth/login');
    } else if (isAuthenticated && isPublicRoute && pathname !== '/') {
      // User is authenticated and trying to access auth pages, redirect to dashboard
      router.push('/dashboard');
    }
  }, [isAuthenticated, pathname, isInitializing, router]);

  // Show loading spinner while initializing
  if (isInitializing || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
