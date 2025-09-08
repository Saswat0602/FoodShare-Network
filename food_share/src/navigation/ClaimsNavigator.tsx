import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ClaimsStackParamList } from '../types';
import ClaimsListScreen from '../screens/claims/ClaimsListScreen';
import ClaimDetailsScreen from '../screens/claims/ClaimDetailsScreen';
import CreateClaimScreen from '../screens/claims/CreateClaimScreen';
import DonorClaimManagementScreen from '../screens/claims/DonorClaimManagementScreen';

const Stack = createNativeStackNavigator<ClaimsStackParamList>();

const ClaimsNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen 
        name="ClaimsList" 
        component={ClaimsListScreen}
      />
      <Stack.Screen 
        name="ClaimDetails" 
        component={ClaimDetailsScreen}
      />
      <Stack.Screen 
        name="CreateClaim" 
        component={CreateClaimScreen}
      />
      <Stack.Screen 
        name="DonorClaimManagement" 
        component={DonorClaimManagementScreen}
      />
    </Stack.Navigator>
  );
};

export default ClaimsNavigator; 