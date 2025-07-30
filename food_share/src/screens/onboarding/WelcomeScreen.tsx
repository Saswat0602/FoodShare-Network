import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import styles from './WelcomeScreenStyles';

const WelcomeScreen: React.FC = () => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.primary }]}>
        Welcome to FoodShare Network
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Join the fight against food waste
      </Text>
    </View>
  );
};

export default WelcomeScreen; 