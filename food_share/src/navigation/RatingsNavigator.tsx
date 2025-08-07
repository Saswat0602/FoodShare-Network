import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RatingsStackParamList } from '../types';
import RatingsListScreen from '../screens/ratings/RatingsListScreen';
import CreateRatingScreen from '../screens/ratings/CreateRatingScreen';
import RatingDetailsScreen from '../screens/ratings/RatingDetailsScreen';

const Stack = createNativeStackNavigator<RatingsStackParamList>();

const RatingsNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="RatingsList"
        component={RatingsListScreen}
      />
      <Stack.Screen
        name="CreateRating"
        component={CreateRatingScreen}
      />
      <Stack.Screen
        name="RatingDetails"
        component={RatingDetailsScreen}
      />
    </Stack.Navigator>
  );
};

export default RatingsNavigator; 