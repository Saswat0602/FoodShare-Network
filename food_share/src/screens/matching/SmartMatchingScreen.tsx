import React from 'react';
import { View, Text, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import MatchesTab from './MatchesTab';
import PreferencesTab from './PreferencesTab';
import AlertsTab from './AlertsTab';
import InsightsTab from './InsightsTab';
import { SmartMatchingScreenStyles } from './SmartMatchingScreenStyles';

const Tab = createMaterialTopTabNavigator();

const SmartMatchingScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[SmartMatchingScreenStyles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[SmartMatchingScreenStyles.header, { paddingTop: insets.top + 10 }]}>
        <Text style={[SmartMatchingScreenStyles.headerTitle, { color: theme.colors.textPrimary }]}>
          Smart Matching
        </Text>
        <Text style={[SmartMatchingScreenStyles.headerSubtitle, { color: theme.colors.textSecondary }]}>
          Find the perfect food matches
        </Text>
      </View>

      {/* Material Top Tabs */}
      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            backgroundColor: '#FFFFFF',
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: '#E5E7EB',
            height: 48,
          },
          tabBarIndicatorStyle: {
            backgroundColor: theme.colors.primary,
            height: 2,
            borderRadius: 1,
          },
          tabBarLabelStyle: {
            fontSize: 13,
            fontWeight: '600',
            textTransform: 'none',
            marginBottom: 8,
          },
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: '#6B7280',
          tabBarContentContainerStyle: {
            alignItems: 'center',
          },
        }}
      >
        <Tab.Screen 
          name="Matches" 
          component={MatchesTab}
          options={{
            tabBarLabel: 'Matches',
          }}
        />
        <Tab.Screen 
          name="Preferences" 
          component={PreferencesTab}
          options={{
            tabBarLabel: 'Preferences',
          }}
        />
        <Tab.Screen 
          name="Alerts" 
          component={AlertsTab}
          options={{
            tabBarLabel: 'Alerts',
          }}
        />
        <Tab.Screen 
          name="Insights" 
          component={InsightsTab}
          options={{
            tabBarLabel: 'Insights',
          }}
        />
      </Tab.Navigator>
    </View>
  );
};

export default SmartMatchingScreen; 