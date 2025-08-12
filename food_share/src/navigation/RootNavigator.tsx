import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { resetAuth } from '../redux/slices/authSlice';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import SplashScreen from '../screens/SplashScreen';

const RootNavigator: React.FC = () => {
  const dispatch = useDispatch();
  const [isAppReady, setIsAppReady] = useState(false);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  useEffect(() => {
    // Simulate app initialization
    const initializeApp = async () => {
      try {
        // Clear any persisted authentication state to ensure login screen shows
        dispatch(resetAuth());
        
        // Simulate loading time for splash screen
        await new Promise(resolve => setTimeout(resolve, 2500));
        
        // For now, we'll always start with login screen
        // You can add logic here to check for stored tokens, biometric auth, etc.
        // Example: Check for valid stored token and validate it with server
        // const storedToken = await AsyncStorage.getItem('authToken');
        // if (storedToken && isValidToken(storedToken)) {
        //   // Auto-login user
        // } else {
        //   // Show login screen
        // }
        
        setIsAppReady(true);
      } catch (error) {
        console.error('App initialization error:', error);
        setIsAppReady(true);
      }
    };

    initializeApp();
  }, [dispatch]);

  // Show splash screen while app is initializing
  if (!isAppReady) {
    return <SplashScreen />;
  }

  // Show auth screens if not authenticated, main app if authenticated
  return isAuthenticated ? <MainNavigator /> : <AuthNavigator />;
};

export default RootNavigator; 