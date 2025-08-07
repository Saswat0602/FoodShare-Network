import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PickupStackParamList } from '../types';
import PickupListScreen from '../screens/pickups/PickupListScreen';
import PickupDetailsScreen from '../screens/pickups/PickupDetailsScreen';

const Stack = createNativeStackNavigator<PickupStackParamList>();

const PickupNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="PickupList"
        component={PickupListScreen}
      />
      <Stack.Screen
        name="PickupDetails"
        component={PickupDetailsScreen}
      />
    </Stack.Navigator>
  );
};

export default PickupNavigator; 