import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PickupsStackParamList } from '../types';
import PickupListScreen from '../screens/pickups/PickupListScreen';
import PickupDetailsScreen from '../screens/pickups/PickupDetailsScreen';

const Stack = createNativeStackNavigator<PickupsStackParamList>();

const PickupNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="PickupsList"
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