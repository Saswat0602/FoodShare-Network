import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { restoreAuthState } from '../redux/slices/authSlice';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import SplashScreen from '../screens/SplashScreen';

const RootNavigator: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const [isAppReady, setIsAppReady] = useState(false);
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const authLoading = useSelector((state: RootState) => state.auth.isLoading);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        console.log('🚀 Initializing app...');
        await dispatch(restoreAuthState());
        setIsAppReady(true);
        console.log('✅ App initialization completed');
      } catch (error) {
        console.error('❌ App initialization error:', error);
        setIsAppReady(true);
      }
    };

    initializeApp();
  }, [dispatch]);

  if (!isAppReady || authLoading) {
    return <SplashScreen />;
  }

  return isAuthenticated ? <MainNavigator /> : <AuthNavigator />;
};

export default RootNavigator; 