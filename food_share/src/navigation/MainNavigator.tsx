import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../contexts/ThemeContext';
import { MainTabParamList } from '../types';

// Import screens (we'll create these later)
import HomeNavigator from './HomeNavigator';
import DonationsNavigator from './DonationsNavigator';
import ClaimsNavigator from './ClaimsNavigator';
import PickupNavigator from './PickupNavigator';
import RatingsNavigator from './RatingsNavigator';
import SearchNavigator from './SearchNavigator';
import SocialNavigator from './SocialNavigator';
import AnalyticsNavigator from './AnalyticsNavigator';
import MatchingNavigator from './MatchingNavigator';
import ScheduleNavigator from './ScheduleNavigator';
import ProfileNavigator from './ProfileNavigator';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const Tab = createBottomTabNavigator<MainTabParamList>();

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
        component={HomeNavigator}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="home-variant" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Donations" 
        component={DonationsNavigator}
        options={{
          tabBarLabel: 'Donations',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="gift" size={size} color={color} />
          ),
        }}
      />
                        <Tab.Screen
                    name="Claims"
                    component={ClaimsNavigator}
                    options={{
                      tabBarLabel: 'Claims',
                      tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="package-variant" size={size} color={color} />
                      ),
                    }}
                  />
                  <Tab.Screen
                    name="Pickups"
                    component={PickupNavigator}
                    options={{
                      tabBarLabel: 'Pickups',
                      tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="truck-delivery" size={size} color={color} />
                      ),
                    }}
                  />
                  <Tab.Screen
                    name="Ratings"
                    component={RatingsNavigator}
                    options={{
                      tabBarLabel: 'Ratings',
                      tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="star" size={size} color={color} />
                      ),
                    }}
                  />
                  <Tab.Screen
                    name="Search"
                    component={SearchNavigator}
                    options={{
                      tabBarLabel: 'Search',
                      tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="magnify" size={size} color={color} />
                      ),
                    }}
                  />
                  <Tab.Screen
                    name="Social"
                    component={SocialNavigator}
                    options={{
                      tabBarLabel: 'Social',
                      tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="account-group" size={size} color={color} />
                      ),
                    }}
                  />
                  <Tab.Screen
                    name="Analytics"
                    component={AnalyticsNavigator}
                    options={{
                      tabBarLabel: 'Analytics',
                      tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="chart-line" size={size} color={color} />
                      ),
                    }}
                  />
                  <Tab.Screen
                    name="Matching"
                    component={MatchingNavigator}
                    options={{
                      tabBarLabel: 'Matching',
                      tabBarIcon: ({ color, size }) => (
                        <MaterialCommunityIcons name="target" size={size} color={color} />
                      ),
                    }}
                  />
      <Tab.Screen 
        name="Schedule" 
        component={ScheduleNavigator}
        options={{
          tabBarLabel: 'Schedule',
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="calendar-clock" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileNavigator}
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