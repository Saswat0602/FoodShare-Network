import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import EnhancedAnalyticsScreen from '../screens/analytics/EnhancedAnalyticsScreen';
import { AnalyticsStackParamList } from '../types/navigation';

const Stack = createStackNavigator<AnalyticsStackParamList>();

const AnalyticsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="EnhancedAnalytics" component={EnhancedAnalyticsScreen} />
    </Stack.Navigator>
  );
};

export default AnalyticsNavigator; 