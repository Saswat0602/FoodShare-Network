import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ScheduleStackParamList } from '../types';
import ScheduleOverviewScreen from '../screens/schedule/ScheduleOverviewScreen';
import ScheduleDetailsScreen from '../screens/schedule/ScheduleDetailsScreen';

const Stack = createNativeStackNavigator<ScheduleStackParamList>();

const ScheduleNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="ScheduleOverview" 
        component={ScheduleOverviewScreen}
      />
      <Stack.Screen 
        name="ScheduleDetails" 
        component={ScheduleDetailsScreen}
      />
    </Stack.Navigator>
  );
};

export default ScheduleNavigator; 