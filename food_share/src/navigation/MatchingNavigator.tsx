import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import SmartMatchingScreen from '../screens/matching/SmartMatchingScreen';
import MatchingDashboard from '../components/matching/MatchingDashboard';
import MatchingPreferencesScreen from '../screens/matching/MatchingPreferencesScreen';
import MatchingInsightsScreen from '../screens/matching/MatchingInsightsScreen';
import MatchesTab from '../screens/matching/MatchesTab';
import PersonalizedPreferencesScreen from '../screens/matching/PersonalizedPreferencesScreen';
import PreferencesScreen from '../screens/matching/PreferencesScreen';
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
        name="MatchingDashboard" 
        component={MatchingDashboard}
        options={{
          title: 'Matching Dashboard',
        }}
      />
      <Stack.Screen 
        name="SmartMatching" 
        component={SmartMatchingScreen}
        options={{
          title: 'Smart Matching',
        }}
      />
      <Stack.Screen 
        name="MatchesTab" 
        component={MatchesTab}
        options={{
          title: 'Matches',
        }}
      />
      <Stack.Screen 
        name="MatchPreferences" 
        component={MatchingPreferencesScreen}
        options={{
          title: 'Matching Preferences',
        }}
      />
      <Stack.Screen 
        name="MatchingInsights" 
        component={MatchingInsightsScreen}
        options={{
          title: 'Matching Insights',
        }}
      />
      <Stack.Screen 
        name="PersonalizedPreferences" 
        component={PersonalizedPreferencesScreen}
        options={{
          title: 'Personalized Preferences',
        }}
      />
      <Stack.Screen 
        name="Preferences" 
        component={PreferencesScreen}
        options={{
          title: 'Preferences',
        }}
      />
    </Stack.Navigator>
  );
};

export default MatchingNavigator; 