import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import styles from './FeaturesScreenStyles';

const FeaturesScreen: React.FC = () => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.primary }]}>
        Features
      </Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
        Connect, Share, Impact
      </Text>
    </View>
  );
};

export default FeaturesScreen; 