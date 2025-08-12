import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../contexts/ThemeContext';
import { MainTabParamList } from '../types';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

// Import screens (we'll create these later)
import HomeNavigator from './HomeNavigator';
import DonationsNavigator from './DonationsNavigator';
import ClaimsNavigator from './ClaimsNavigator';
import PickupNavigator from './PickupNavigator';
import MatchingNavigator from './MatchingNavigator';
import ScheduleNavigator from './ScheduleNavigator';
import ProfileNavigator from './ProfileNavigator';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const Tab = createBottomTabNavigator<MainTabParamList>();

// Wrapper components with error boundaries
const HomeNavigatorWithErrorBoundary = () => (
  <ErrorBoundary>
    <HomeNavigator />
  </ErrorBoundary>
);

const DonationsNavigatorWithErrorBoundary = () => (
  <ErrorBoundary>
    <DonationsNavigator />
  </ErrorBoundary>
);

const ClaimsNavigatorWithErrorBoundary = () => (
  <ErrorBoundary>
    <ClaimsNavigator />
  </ErrorBoundary>
);

const PickupNavigatorWithErrorBoundary = () => (
  <ErrorBoundary>
    <PickupNavigator />
  </ErrorBoundary>
);

const MatchingNavigatorWithErrorBoundary = () => (
  <ErrorBoundary>
    <MatchingNavigator />
  </ErrorBoundary>
);

const ProfileNavigatorWithErrorBoundary = () => (
  <ErrorBoundary>
    <ProfileNavigator />
  </ErrorBoundary>
);

const MainNavigator: React.FC = () => {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: theme.colors.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
          elevation: 8,
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeNavigatorWithErrorBoundary}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-variant" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Donations" 
        component={DonationsNavigatorWithErrorBoundary}
        options={{
          tabBarLabel: 'Donations',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="gift" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Claims"
        component={ClaimsNavigatorWithErrorBoundary}
        options={{
          tabBarLabel: 'Claims',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="package-variant" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Pickups"
        component={PickupNavigatorWithErrorBoundary}
        options={{
          tabBarLabel: 'Pickups',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="truck-delivery" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Matching"
        component={MatchingNavigatorWithErrorBoundary}
        options={{
          tabBarLabel: 'Matching',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="target" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileNavigatorWithErrorBoundary}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="account-circle" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator; 