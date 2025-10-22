/**
 * Streaks Display Component
 * Shows user's active streaks
 */

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Streak } from '../../types/gamification';

interface StreaksDisplayProps {
  streaks: Streak[];
  loading?: boolean;
}

const StreaksDisplay: React.FC<StreaksDisplayProps> = ({ streaks, loading }) => {
  const { theme } = useTheme();

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          Loading streaks...
        </Text>
      </View>
    );
  }

  if (!streaks || streaks.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
        <MaterialCommunityIcons name="fire-off" size={40} color={theme.colors.textSecondary} />
        <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
          No active streaks
        </Text>
        <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
          Start your streak today!
        </Text>
      </View>
    );
  }

  const getStreakIcon = (type: string) => {
    switch (type) {
      case 'donation':
        return 'gift';
      case 'claim':
        return 'hand-heart';
      case 'volunteer':
        return 'account-heart';
      default:
        return 'fire';
    }
  };

  const getStreakColor = (type: string) => {
    switch (type) {
      case 'donation':
        return '#FF6B6B';
      case 'claim':
        return '#4ECDC4';
      case 'volunteer':
        return '#9B59B6';
      default:
        return '#F39C12';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="fire" size={24} color={theme.colors.primary} />
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Active Streaks
        </Text>
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {streaks.map((streak) => {
          const color = getStreakColor(streak.type);
          
          return (
            <View
              key={streak.id}
              style={[styles.streakCard, { backgroundColor: theme.colors.surface }]}
            >
              {/* Icon */}
              <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                <MaterialCommunityIcons 
                  name={getStreakIcon(streak.type)} 
                  size={28} 
                  color={color} 
                />
              </View>

              {/* Streak Count */}
              <View style={styles.streakCount}>
                <MaterialCommunityIcons name="fire" size={20} color="#FF6B6B" />
                <Text style={[styles.countText, { color: theme.colors.textPrimary }]}>
                  {streak.currentStreak}
                </Text>
                <Text style={[styles.daysText, { color: theme.colors.textSecondary }]}>
                  days
                </Text>
              </View>

              {/* Type */}
              <Text style={[styles.typeText, { color: theme.colors.textPrimary }]}>
                {streak.type.charAt(0).toUpperCase() + streak.type.slice(1)}
              </Text>

              {/* Best Record */}
              <View style={[styles.bestBadge, { backgroundColor: color + '15' }]}>
                <MaterialCommunityIcons name="trophy" size={12} color={color} />
                <Text style={[styles.bestText, { color }]}>
                  Best: {streak.longestStreak}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  streakCard: {
    width: 140,
    padding: 16,
    borderRadius: 16,
    marginRight: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  streakCount: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  countText: {
    fontSize: 28,
    fontWeight: 'bold',
    marginHorizontal: 4,
  },
  daysText: {
    fontSize: 12,
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  bestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bestText: {
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 14,
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 4,
  },
});

export default StreaksDisplay;

