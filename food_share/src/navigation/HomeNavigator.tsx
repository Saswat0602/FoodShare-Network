import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../types';
import DashboardScreen from '../screens/home/DashboardScreen';
import RecentActivityScreen from '../screens/home/RecentActivityScreen';
import AnalyticsScreen from '../screens/analytics/AnalyticsScreen';
// Note: AchievementsScreen removed - gamification is now handled in ProfileScreen

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="RecentActivity" 
        component={RecentActivityScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="Analytics" 
        component={AnalyticsScreen}
        options={{ headerShown: false }}
      />
      {/* Note: Achievements screen removed - gamification is now in ProfileScreen */}
    </Stack.Navigator>
  );
};

export default HomeNavigator; 