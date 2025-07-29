import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ScheduleStackParamList } from '../types';
import ScheduleOverviewScreen from '../screens/schedule/ScheduleOverviewScreen';

const Stack = createNativeStackNavigator<ScheduleStackParamList>();

const ScheduleNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ScheduleOverview" 
        component={ScheduleOverviewScreen}
        options={{ title: 'Schedule' }}
      />
    </Stack.Navigator>
  );
};

export default ScheduleNavigator; 