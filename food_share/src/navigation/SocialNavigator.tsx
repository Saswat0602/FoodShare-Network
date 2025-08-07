import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SocialStackParamList } from '../types';
import SocialFeedScreen from '../screens/social/SocialFeedScreen';

const Stack = createNativeStackNavigator<SocialStackParamList>();

const SocialNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="SocialFeed"
        component={SocialFeedScreen}
      />
    </Stack.Navigator>
  );
};

export default SocialNavigator; 