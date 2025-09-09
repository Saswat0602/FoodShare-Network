import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/FontAwesome';
import { AnalyticsDashboardProps } from '../../types';
import LinearGradient from 'react-native-linear-gradient';

const { width } = Dimensions.get('window');

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  analytics,
  onViewDetails
}) => {
  const { theme } = useTheme();

  if (!analytics) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Icon name="bar-chart" size={40} color={theme.colors.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
            No analytics data available
          </Text>
        </View>
      </View>
    );
  }

  const formatNumber = (num: number | undefined) => {
    if (!num || isNaN(num)) return '0';
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatCurrency = (amount: number | undefined) => {
    if (!amount || isNaN(amount)) return '$0';
    return `$${amount.toLocaleString()}`;
  };

  const formatWeight = (kg: number | undefined) => {
    if (!kg || isNaN(kg)) return '0 kg';
    if (kg >= 1000) {
      return `${(kg / 1000).toFixed(1)} tons`;
    }
    return `${kg.toFixed(1)} kg`;
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Impact Overview */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="chart-line" size={20} color={theme.colors.primary} />
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Impact Overview
          </Text>
          {onViewDetails && (
            <TouchableOpacity onPress={onViewDetails}>
              <Text style={[styles.viewDetailsText, { color: theme.colors.primary }]}>
                View Details
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.impactGrid}>
          <View style={styles.impactCard}>
            <LinearGradient
              colors={['#4CAF50', '#45a049']}
              style={styles.impactGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Icon name="leaf" size={24} color="#fff" />
            </LinearGradient>
            <Text style={[styles.impactValue, { color: theme.colors.textPrimary }]}>
              {formatWeight(analytics.totalCarbonSaved)}
            </Text>
            <Text style={[styles.impactLabel, { color: theme.colors.textSecondary }]}>
              Carbon Saved
            </Text>
          </View>

          <View style={styles.impactCard}>
            <LinearGradient
              colors={['#2196F3', '#1976D2']}
              style={styles.impactGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Icon name="dollar" size={24} color="#fff" />
            </LinearGradient>
            <Text style={[styles.impactValue, { color: theme.colors.textPrimary }]}>
              {formatCurrency(analytics.totalMoneySaved)}
            </Text>
            <Text style={[styles.impactLabel, { color: theme.colors.textSecondary }]}>
              Money Saved
            </Text>
          </View>

          <View style={styles.impactCard}>
            <LinearGradient
              colors={['#FF9800', '#F57C00']}
              style={styles.impactGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Icon name="users" size={24} color="#fff" />
            </LinearGradient>
            <Text style={[styles.impactValue, { color: theme.colors.textPrimary }]}>
              {formatNumber(analytics.totalPeopleHelped)}
            </Text>
            <Text style={[styles.impactLabel, { color: theme.colors.textSecondary }]}>
              People Helped
            </Text>
          </View>
        </View>
      </View>

      {/* Activity Stats */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Activity Statistics
        </Text>
        
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.statIcon, { backgroundColor: '#4CAF50' + '20' }]}>
              <Icon name="gift" size={20} color="#4CAF50" />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
              {analytics.totalDonations}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Total Donations
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.statIcon, { backgroundColor: '#2196F3' + '20' }]}>
              <Icon name="check-circle" size={20} color="#2196F3" />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
              {analytics.totalClaims}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Total Claims
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.statIcon, { backgroundColor: '#FF9800' + '20' }]}>
              <Icon name="heart" size={20} color="#FF9800" />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
              {analytics.totalVolunteerHours.toFixed(1)}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Volunteer Hours
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.statIcon, { backgroundColor: '#9C27B0' + '20' }]}>
              <Icon name="star" size={20} color="#9C27B0" />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
              {analytics.averageRating.toFixed(1)}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Average Rating
            </Text>
          </View>
        </View>
      </View>

      {/* Gamification Stats */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Gamification
        </Text>
        
        <View style={styles.gamificationGrid}>
          <View style={[styles.gamificationCard, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.gamificationIcon, { backgroundColor: '#FFD700' + '20' }]}>
              <Icon name="trophy" size={24} color="#FFD700" />
            </View>
            <View style={styles.gamificationContent}>
              <Text style={[styles.gamificationValue, { color: theme.colors.textPrimary }]}>
                {analytics.totalAchievements}
              </Text>
              <Text style={[styles.gamificationLabel, { color: theme.colors.textSecondary }]}>
                Achievements
              </Text>
            </View>
          </View>

          <View style={[styles.gamificationCard, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.gamificationIcon, { backgroundColor: '#4CAF50' + '20' }]}>
              <Icon name="medal" size={24} color="#4CAF50" />
            </View>
            <View style={styles.gamificationContent}>
              <Text style={[styles.gamificationValue, { color: theme.colors.textPrimary }]}>
                {analytics.totalBadges}
              </Text>
              <Text style={[styles.gamificationLabel, { color: theme.colors.textSecondary }]}>
                Badges
              </Text>
            </View>
          </View>

          <View style={[styles.gamificationCard, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.gamificationIcon, { backgroundColor: '#FF5722' + '20' }]}>
              <Icon name="fire" size={24} color="#FF5722" />
            </View>
            <View style={styles.gamificationContent}>
              <Text style={[styles.gamificationValue, { color: theme.colors.textPrimary }]}>
                {analytics.currentDonationStreak}
              </Text>
              <Text style={[styles.gamificationLabel, { color: theme.colors.textSecondary }]}>
                Donation Streak
              </Text>
            </View>
          </View>

          <View style={[styles.gamificationCard, { backgroundColor: theme.colors.surface }]}>
            <View style={[styles.gamificationIcon, { backgroundColor: '#2196F3' + '20' }]}>
              <Icon name="star" size={24} color="#2196F3" />
            </View>
            <View style={styles.gamificationContent}>
              <Text style={[styles.gamificationValue, { color: theme.colors.textPrimary }]}>
                {analytics.totalPoints}
              </Text>
              <Text style={[styles.gamificationLabel, { color: theme.colors.textSecondary }]}>
                Total Points
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Social Stats */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Social Impact
        </Text>
        
        <View style={styles.socialGrid}>
          <View style={[styles.socialCard, { backgroundColor: theme.colors.surface }]}>
            <Icon name="users" size={24} color={theme.colors.primary} />
            <Text style={[styles.socialValue, { color: theme.colors.textPrimary }]}>
              {analytics.followersCount}
            </Text>
            <Text style={[styles.socialLabel, { color: theme.colors.textSecondary }]}>
              Followers
            </Text>
          </View>

          <View style={[styles.socialCard, { backgroundColor: theme.colors.surface }]}>
            <Icon name="user-plus" size={24} color={theme.colors.primary} />
            <Text style={[styles.socialValue, { color: theme.colors.textPrimary }]}>
              {analytics.followingCount}
            </Text>
            <Text style={[styles.socialLabel, { color: theme.colors.textSecondary }]}>
              Following
            </Text>
          </View>

          <View style={[styles.socialCard, { backgroundColor: theme.colors.surface }]}>
            <Icon name="chart-bar" size={24} color={theme.colors.primary} />
            <Text style={[styles.socialValue, { color: theme.colors.textPrimary }]}>
              {analytics.impactScore ? analytics.impactScore.toFixed(1) : '0.0'}
            </Text>
            <Text style={[styles.socialLabel, { color: theme.colors.textSecondary }]}>
              Impact Score
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: '600',
  },
  impactGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  impactCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  impactGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  impactValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  impactLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: (width - 64) / 2,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  gamificationGrid: {
    gap: 12,
  },
  gamificationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  gamificationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  gamificationContent: {
    flex: 1,
  },
  gamificationValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  gamificationLabel: {
    fontSize: 14,
  },
  socialGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  socialCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  socialValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  socialLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 12,
  },
});

export default AnalyticsDashboard; 