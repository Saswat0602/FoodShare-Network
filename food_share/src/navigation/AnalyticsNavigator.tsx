import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import UserAnalyticsScreen from '../screens/analytics/UserAnalyticsScreen';
import { AnalyticsStackParamList } from '../types/navigation';

const Stack = createStackNavigator<AnalyticsStackParamList>();

const AnalyticsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="UserAnalytics" component={UserAnalyticsScreen} />
    </Stack.Navigator>
  );
};

export default AnalyticsNavigator; 