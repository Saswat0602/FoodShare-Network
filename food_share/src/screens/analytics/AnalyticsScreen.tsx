import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { usePersonalAnalytics } from '../../hooks/useAnalytics';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import { Achievement, ActivityItem } from '../../types/analytics';

const { width } = Dimensions.get('window');

const AnalyticsScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const { data: analytics, loading, error, refetch } = usePersonalAnalytics();
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'type' | 'impact'>('date');

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  const formatNumber = (num: number | undefined) => {
    if (!num || isNaN(num)) return '0';
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatWeight = (kg: number | undefined) => {
    if (!kg || isNaN(kg)) return '0 kg';
    if (kg >= 1000) {
      return `${(kg / 1000).toFixed(1)} tons`;
    }
    return `${kg.toFixed(1)} kg`;
  };

  const formatCurrency = (amount: number | undefined) => {
    if (!amount || isNaN(amount)) return '$0';
    return `$${amount.toLocaleString()}`;
  };

  const StatCard: React.FC<{
    icon: string;
    title: string;
    value: string | number;
    subtitle?: string;
    color?: string;
    gradient?: string[];
  }> = ({ icon, title, value, subtitle, color = theme.colors.primary, gradient }) => (
    <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
      {gradient ? (
        <LinearGradient
          colors={gradient}
          style={styles.statGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <MaterialCommunityIcons name={icon} size={24} color="#fff" />
        </LinearGradient>
      ) : (
        <View style={[styles.statIcon, { backgroundColor: color + '20' }]}>
          <MaterialCommunityIcons name={icon} size={24} color={color} />
        </View>
      )}
      <View style={styles.statContent}>
        <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
          {value}
        </Text>
        <Text style={[styles.statTitle, { color: theme.colors.textSecondary }]}>
          {title}
        </Text>
        {subtitle && (
          <Text style={[styles.statSubtitle, { color: theme.colors.textSecondary }]}>
            {subtitle}
          </Text>
        )}
      </View>
    </View>
  );

  const SortButton: React.FC<{
    title: string;
    active: boolean;
    onPress: () => void;
  }> = ({ title, active, onPress }) => (
    <TouchableOpacity
      style={[
        styles.sortButton,
        { 
          backgroundColor: active ? theme.colors.primary : theme.colors.surface,
          borderColor: theme.colors.primary
        }
      ]}
      onPress={onPress}
    >
      <Text style={[
        styles.sortButtonText,
        { color: active ? '#fff' : theme.colors.primary }
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  if (loading && !analytics) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          Loading analytics...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: theme.colors.background }]}>
        <MaterialCommunityIcons name="alert-circle" size={64} color={theme.colors.error} />
        <Text style={[styles.errorText, { color: theme.colors.textPrimary }]}>
          Failed to load analytics
        </Text>
        <Text style={[styles.errorSubtext, { color: theme.colors.textSecondary }]}>
          {error}
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
          onPress={refetch}
        >
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!analytics) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: theme.colors.background }]}>
        <MaterialCommunityIcons name="chart-line" size={64} color={theme.colors.textSecondary} />
        <Text style={[styles.emptyText, { color: theme.colors.textPrimary }]}>
          No analytics data available
        </Text>
        <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
          Start donating and claiming to see your impact
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="arrow-left" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
          Analytics
        </Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={refetch}
        >
          <MaterialCommunityIcons name="refresh" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
      >
        {/* Overview Stats */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Overview
          </Text>
          <View style={styles.statsGrid}>
            <StatCard
              icon="gift"
              title="Donations"
              value={formatNumber(analytics.overview?.totalDonations)}
              subtitle="Items shared"
              gradient={['#4CAF50', '#45a049']}
            />
            <StatCard
              icon="hand-heart"
              title="Claims"
              value={formatNumber(analytics.overview?.totalClaims)}
              subtitle="Items received"
              gradient={['#2196F3', '#1976D2']}
            />
            <StatCard
              icon="star"
              title="Ratings"
              value={formatNumber(analytics.overview?.totalRatings)}
              subtitle="Reviews given"
              gradient={['#FF9800', '#F57C00']}
            />
            <StatCard
              icon="trophy"
              title="Achievements"
              value={formatNumber(analytics.overview?.totalAchievements)}
              subtitle="Badges earned"
              gradient={['#9C27B0', '#7B1FA2']}
            />
          </View>
        </View>

        {/* Impact Metrics */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Impact
          </Text>
          <View style={styles.impactGrid}>
            <StatCard
              icon="leaf"
              title="Carbon Saved"
              value={formatWeight(analytics.impact?.carbonSaved)}
              subtitle="Environmental impact"
              color="#4CAF50"
            />
            <StatCard
              icon="currency-usd"
              title="Money Saved"
              value={formatCurrency(analytics.impact?.moneySaved)}
              subtitle="Economic impact"
              color="#2196F3"
            />
            <StatCard
              icon="account-group"
              title="People Helped"
              value={formatNumber(analytics.impact?.peopleHelped)}
              subtitle="Community impact"
              color="#FF9800"
            />
            <StatCard
              icon="food"
              title="Meals Provided"
              value={formatNumber(analytics.impact?.mealsProvided)}
              subtitle="Food impact"
              color="#9C27B0"
            />
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Recent Activity
            </Text>
            <View style={styles.sortButtons}>
              <SortButton
                title="Date"
                active={sortBy === 'date'}
                onPress={() => setSortBy('date')}
              />
              <SortButton
                title="Type"
                active={sortBy === 'type'}
                onPress={() => setSortBy('type')}
              />
              <SortButton
                title="Impact"
                active={sortBy === 'impact'}
                onPress={() => setSortBy('impact')}
              />
            </View>
          </View>
          
          {analytics.recentActivity && analytics.recentActivity.length > 0 ? (
            <View style={styles.activityList}>
              {analytics.recentActivity.slice(0, 10).map((activity: ActivityItem, index: number) => (
                <View key={index} style={[styles.activityItem, { backgroundColor: theme.colors.surface }]}>
                  <View style={[styles.activityIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                    <MaterialCommunityIcons 
                      name={activity.type === 'donation' ? 'gift' : 
                            activity.type === 'claim' ? 'hand-heart' :
                            activity.type === 'rating' ? 'star' : 'trophy'} 
                      size={20} 
                      color={theme.colors.primary} 
                    />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={[styles.activityTitle, { color: theme.colors.textPrimary }]}>
                      {activity.title}
                    </Text>
                    {activity.description && (
                      <Text style={[styles.activityDescription, { color: theme.colors.textSecondary }]}>
                        {activity.description}
                      </Text>
                    )}
                    <Text style={[styles.activityDate, { color: theme.colors.textSecondary }]}>
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <MaterialCommunityIcons name="history" size={40} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                No recent activity
              </Text>
            </View>
          )}
        </View>

        {/* Achievements */}
        {analytics.achievements && analytics.achievements.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Recent Achievements
            </Text>
            <View style={styles.achievementsGrid}>
              {analytics.achievements.slice(0, 6).map((achievement: Achievement, index: number) => (
                <View key={index} style={[styles.achievementCard, { backgroundColor: theme.colors.surface }]}>
                  <View style={[styles.achievementIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                    <MaterialCommunityIcons name="trophy" size={20} color={theme.colors.primary} />
                  </View>
                  <Text style={[styles.achievementName, { color: theme.colors.textPrimary }]}>
                    {achievement.name}
                  </Text>
                  <Text style={[styles.achievementDate, { color: theme.colors.textSecondary }]}>
                    {new Date(achievement.earnedAt).toLocaleDateString()}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  refreshButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 48) / 2,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  statTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  statSubtitle: {
    fontSize: 12,
  },
  impactGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  sortButtonText: {
    fontSize: 12,
    fontWeight: '500',
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  activityDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  activityDate: {
    fontSize: 12,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  achievementCard: {
    width: (width - 48) / 2,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  achievementIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  achievementName: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 4,
  },
  achievementDate: {
    fontSize: 12,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 12,
  },
  errorText: {
    fontSize: 18,
    fontWeight: '500',
    marginTop: 12,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default AnalyticsScreen;