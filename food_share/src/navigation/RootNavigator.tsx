import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../contexts/ThemeContext';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { resetAuth } from '../redux/slices/authSlice';
import AuthNavigator from './AuthNavigator';
import MainNavigator from './MainNavigator';
import SplashScreen from '../screens/SplashScreen';
import ErrorBoundary from '../components/common/ErrorBoundary';

// Import screens
import DashboardScreen from '../screens/home/DashboardScreen';
import DonationsListScreen from '../screens/donations/DonationsListScreen';
import DonationDetailsScreen from '../screens/donations/DonationDetailsScreen';
import CreateDonationScreen from '../screens/donations/CreateDonationScreen';
import ScheduleOverviewScreen from '../screens/schedule/ScheduleOverviewScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';

// Home Stack
const HomeStack = createNativeStackNavigator();
const HomeStackNavigator = () => (
  <ErrorBoundary>
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Dashboard" component={DashboardScreen} />
    </HomeStack.Navigator>
  </ErrorBoundary>
);

// Donations Stack
const DonationsStack = createNativeStackNavigator();
const DonationsStackNavigator = () => (
  <ErrorBoundary>
    <DonationsStack.Navigator screenOptions={{ headerShown: false }}>
      <DonationsStack.Screen name="DonationsList" component={DonationsListScreen} />
      <DonationsStack.Screen name="DonationDetails" component={DonationDetailsScreen} />
      <DonationsStack.Screen name="CreateDonation" component={CreateDonationScreen} />
    </DonationsStack.Navigator>
  </ErrorBoundary>
);

// Schedule Stack
const ScheduleStack = createNativeStackNavigator();
const ScheduleStackNavigator = () => (
  <ErrorBoundary>
    <ScheduleStack.Navigator screenOptions={{ headerShown: false }}>
      <ScheduleStack.Screen name="ScheduleOverview" component={ScheduleOverviewScreen} />
    </ScheduleStack.Navigator>
  </ErrorBoundary>
);

// Profile Stack
const ProfileStack = createNativeStackNavigator();
const ProfileStackNavigator = () => (
  <ErrorBoundary>
    <ProfileStack.Navigator screenOptions={{ headerShown: false }}>
      <ProfileStack.Screen name="Profile" component={ProfileScreen} />
      <ProfileStack.Screen name="Settings" component={SettingsScreen} />
    </ProfileStack.Navigator>
  </ErrorBoundary>
);

const Tab = createBottomTabNavigator();

const RootNavigator: React.FC = () => {
  const { theme } = useTheme();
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