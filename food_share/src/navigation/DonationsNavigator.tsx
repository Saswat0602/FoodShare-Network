import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DonationsStackParamList } from '../types';
import DonationsListScreen from '../screens/donations/DonationsListScreen';
import DonationDetailsScreen from '../screens/donations/DonationDetailsScreen';
import CreateDonationScreen from '../screens/donations/CreateDonationScreen';

const Stack = createNativeStackNavigator<DonationsStackParamList>();

const DonationsNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="DonationsList" 
        component={DonationsListScreen}
      />
      <Stack.Screen 
        name="DonationDetails" 
        component={DonationDetailsScreen}
      />
      <Stack.Screen 
        name="CreateDonation" 
        component={CreateDonationScreen}
      />
      <Stack.Screen 
        name="EditDonation" 
        component={CreateDonationScreen}
      />
    </Stack.Navigator>
  );
};

export default DonationsNavigator; 