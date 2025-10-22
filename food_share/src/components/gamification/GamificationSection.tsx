/**
 * Gamification Section Component
 * Complete gamification display for profile screen
 * Includes stats, achievements, badges, and streaks
 */

import React, { useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useGamification } from '../../hooks/useGamification';
import GamificationStatsCard from './GamificationStatsCard';
import AchievementsBadges from './AchievementsBadges';
import StreaksDisplay from './StreaksDisplay';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface GamificationSectionProps {
  userId: string;
  onViewAllPress?: () => void;
  onAchievementPress?: (achievement: any) => void;
  onBadgePress?: (badge: any) => void;
}

const GamificationSection: React.FC<GamificationSectionProps> = ({
  userId,
  onViewAllPress,
  onAchievementPress,
  onBadgePress,
}) => {
  const { theme } = useTheme();
  const {
    stats,
    achievements,
    badges,
    streaks,
    loading,
    error,
    loadGamificationOverview,
    refreshStats,
  } = useGamification();

  // Load gamification data on mount
  useEffect(() => {
    if (userId) {
      loadGamificationOverview(userId);
    }
  }, [userId, loadGamificationOverview]);

  // Handle refresh
  const handleRefresh = () => {
    if (userId) {
      loadGamificationOverview(userId);
    }
  };

  // Show loading state
  if (loading && !stats) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Loading your achievements...
          </Text>
        </View>
      </View>
    );
  }

  // Show error state
  if (error && !stats) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.errorContainer}>
          <MaterialCommunityIcons 
            name="alert-circle-outline" 
            size={48} 
            color={theme.colors.error} 
          />
          <Text style={[styles.errorText, { color: theme.colors.error }]}>
            {error}
          </Text>
          <TouchableOpacity
            onPress={handleRefresh}
            style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header with View All button */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons name="gamepad-variant" size={24} color={theme.colors.primary} />
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Gamification
          </Text>
        </View>
        {onViewAllPress && (
          <TouchableOpacity onPress={onViewAllPress} style={styles.viewAllButton}>
            <Text style={[styles.viewAllText, { color: theme.colors.primary }]}>
              View All
            </Text>
            <MaterialCommunityIcons 
              name="chevron-right" 
              size={20} 
              color={theme.colors.primary} 
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Stats Card */}
      <GamificationStatsCard stats={stats} loading={loading} />

      {/* Streaks */}
      {streaks && streaks.length > 0 && (
        <StreaksDisplay streaks={streaks} loading={loading} />
      )}

      {/* Achievements & Badges */}
      <AchievementsBadges
        achievements={achievements}
        badges={badges}
        onAchievementPress={onAchievementPress}
        onBadgePress={onBadgePress}
      />

      {/* Refresh Button */}
      {!loading && (
        <TouchableOpacity
          onPress={handleRefresh}
          style={[styles.refreshButton, { backgroundColor: theme.colors.surface }]}
        >
          <MaterialCommunityIcons name="refresh" size={20} color={theme.colors.primary} />
          <Text style={[styles.refreshText, { color: theme.colors.primary }]}>
            Refresh Stats
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    marginBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
  },
  errorContainer: {
    padding: 40,
    alignItems: 'center',
  },
  errorText: {
    marginTop: 16,
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '600',
  },
  refreshButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  refreshText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default GamificationSection;

