import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeStackParamList } from '../types';
import DashboardScreen from '../screens/home/DashboardScreen';
import RecentActivityScreen from '../screens/home/RecentActivityScreen';
import AnalyticsScreen from '../screens/analytics/AnalyticsScreen';
import AchievementsScreen from '../screens/profile/AchievementsScreen';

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
      <Stack.Screen 
        name="Achievements" 
        component={AchievementsScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default HomeNavigator; 