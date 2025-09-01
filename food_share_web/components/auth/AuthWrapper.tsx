"use client"

import { useEffect, useState, useRef } from 'react';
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
  const hasInitialized = useRef(false);

  useEffect(() => {
    // Prevent multiple initializations
    if (hasInitialized.current) {
      setIsInitializing(false);
      return;
    }

    const initializeAuth = async () => {
      try {
        console.log('🔐 Initializing authentication...');
        
        // Check if we have a refresh token in localStorage
        const refreshTokenFromStorage = localStorage.getItem('refreshToken');
        
        if (refreshTokenFromStorage) {
          console.log('🔄 Found refresh token, attempting to fetch user data...');
          console.log('🔍 Refresh token length:', refreshTokenFromStorage.length);
          
          // Try to fetch user data using refresh token
          const result = await dispatch(fetchUserWithToken(refreshTokenFromStorage));
          
          if (fetchUserWithToken.fulfilled.match(result)) {
            // User data fetched successfully, user is authenticated
            console.log('✅ User data fetched successfully');
            console.log('🔍 User role:', result.payload.user.role);
            console.log('🔍 Token stored:', result.payload.token ? 'Yes' : 'No');
          } else {
            // Token refresh failed, clear storage
            localStorage.removeItem('refreshToken');
            console.log('❌ Token refresh failed, clearing storage');
            console.log('❌ Error:', result.error);
          }
        } else {
          console.log('📝 No refresh token found');
        }
      } catch (error) {
        console.error('🚨 Auth initialization error:', error);
        localStorage.removeItem('refreshToken');
      } finally {
        hasInitialized.current = true;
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
      console.log('🚫 Redirecting to login - not authenticated');
      router.push('/auth/login');
    } else if (isAuthenticated && isPublicRoute && pathname !== '/') {
      // User is authenticated and trying to access auth pages, redirect to dashboard
      console.log('✅ Redirecting to dashboard - already authenticated');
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
