import { clearAuthData } from './authPersistence';

// Logout handler function
export const handleLogout = async () => {
  try {
    // Clear auth data
    await clearAuthData();
    
    // For React Native, the navigation will be handled by the RootNavigator
    // which checks the auth state from Redux store
    console.log('🔄 Logging out user - auth data cleared');
    
    // The axios interceptor will trigger this, and the RootNavigator
    // will automatically redirect to login screen when isAuthenticated becomes false
  } catch (error) {
    console.error('❌ Error during logout:', error);
  }
};
