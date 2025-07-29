import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { DonationsStackParamList } from '../types';
import DonationsListScreen from '../screens/donations/DonationsListScreen';
import DonationDetailsScreen from '../screens/donations/DonationDetailsScreen';
import CreateDonationScreen from '../screens/donations/CreateDonationScreen';

const Stack = createNativeStackNavigator<DonationsStackParamList>();

const DonationsNavigator: React.FC = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="DonationsList" 
        component={DonationsListScreen}
        options={{ title: 'Donations' }}
      />
      <Stack.Screen 
        name="DonationDetails" 
        component={DonationDetailsScreen}
        options={{ title: 'Donation Details' }}
      />
      <Stack.Screen 
        name="CreateDonation" 
        component={CreateDonationScreen}
        options={{ title: 'Create Donation' }}
      />
    </Stack.Navigator>
  );
};

export default DonationsNavigator; 