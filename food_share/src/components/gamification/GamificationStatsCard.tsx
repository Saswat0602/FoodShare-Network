/**
 * Gamification Stats Card
 * Displays user's gamification stats (level, points, rank)
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { GamificationStats, calculateLevelProgress } from '../../types/gamification';

interface GamificationStatsCardProps {
  stats: GamificationStats | null;
  loading?: boolean;
}

const GamificationStatsCard: React.FC<GamificationStatsCardProps> = ({ stats, loading }) => {
  const { theme } = useTheme();

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          Loading stats...
        </Text>
      </View>
    );
  }

  if (!stats) {
    return null;
  }

  const progress = calculateLevelProgress(stats.totalPoints);

  return (
    <LinearGradient
      colors={[theme.colors.primary, theme.colors.primaryLight]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Level & Points */}
      <View style={styles.header}>
        <View style={styles.levelContainer}>
          <MaterialCommunityIcons name="shield-star" size={32} color="#FFF" />
          <View style={styles.levelInfo}>
            <Text style={styles.levelLabel}>Level</Text>
            <Text style={styles.levelValue}>{stats.level}</Text>
          </View>
        </View>
        <View style={styles.pointsContainer}>
          <MaterialCommunityIcons name="star-circle" size={24} color="#FFF" />
          <Text style={styles.pointsText}>{stats.totalPoints} pts</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            {stats.totalPoints} / {stats.nextLevelPoints} to Level {stats.level + 1}
          </Text>
          <Text style={styles.progressPercentage}>
            {Math.round(progress)}%
          </Text>
        </View>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="trophy" size={20} color="#FFD700" />
          <Text style={styles.statValue}>{stats.totalAchievements}</Text>
          <Text style={styles.statLabel}>Achievements</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="medal" size={20} color="#FFD700" />
          <Text style={styles.statValue}>{stats.totalBadges}</Text>
          <Text style={styles.statLabel}>Badges</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <MaterialCommunityIcons name="podium" size={20} color="#FFD700" />
          <Text style={styles.statValue}>#{stats.rank}</Text>
          <Text style={styles.statLabel}>Rank</Text>
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  loadingText: {
    textAlign: 'center',
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  levelInfo: {
    marginLeft: 12,
  },
  levelLabel: {
    fontSize: 12,
    color: '#FFF',
    opacity: 0.9,
  },
  levelValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  pointsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pointsText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginLeft: 6,
  },
  progressSection: {
    marginBottom: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: '#FFF',
    opacity: 0.9,
  },
  progressPercentage: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#FFF',
  },
  progressBarContainer: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#FFF',
    borderRadius: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.3)',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFF',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#FFF',
    opacity: 0.8,
    marginTop: 2,
  },
});

export default GamificationStatsCard;

