import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import SmartMatchingScreen from '../screens/matching/SmartMatchingScreen';
import { MatchingStackParamList } from '../types/navigation';

const Stack = createStackNavigator<MatchingStackParamList>();

const MatchingNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen 
        name="SmartMatching" 
        component={SmartMatchingScreen}
        options={{
          title: 'Smart Matching',
        }}
      />
      {/* Add additional matching-related screens here */}
      {/* Example:
      <Stack.Screen 
        name="MatchDetails" 
        component={MatchDetailsScreen}
        options={{
          title: 'Match Details',
        }}
      />
      <Stack.Screen 
        name="MatchingSettings" 
        component={MatchingSettingsScreen}
        options={{
          title: 'Matching Settings',
        }}
      />
      */}
    </Stack.Navigator>
  );
};

export default MatchingNavigator; 