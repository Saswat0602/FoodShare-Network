import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get('window');

const EnhancedAnalyticsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'personal' | 'community' | 'platform'>('personal');

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Refresh analytics data
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const renderMetricCard = (title: string, value: string, subtitle: string, icon: string, color: string) => (
    <View style={[styles.metricCard, { backgroundColor: theme.colors.surface }]}>
      <View style={[styles.metricIcon, { backgroundColor: color + '20' }]}>
        <Icon name={icon} size={24} color={color} />
      </View>
      <View style={styles.metricContent}>
        <Text style={[styles.metricValue, { color: theme.colors.textPrimary }]}>{value}</Text>
        <Text style={[styles.metricTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.metricSubtitle, { color: theme.colors.textSecondary }]}>{subtitle}</Text>
      </View>
    </View>
  );

  const renderProgressCard = (title: string, progress: number, target: number, icon: string, color: string) => {
    const percentage = Math.min((progress / target) * 100, 100);
    
    return (
      <View style={[styles.progressCard, { backgroundColor: theme.colors.surface }]}>
        <View style={styles.progressHeader}>
          <Icon name={icon} size={20} color={color} />
          <Text style={[styles.progressTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
        </View>
        <View style={styles.progressContent}>
          <View style={styles.progressStats}>
            <Text style={[styles.progressValue, { color: theme.colors.textPrimary }]}>{progress}</Text>
            <Text style={[styles.progressTarget, { color: theme.colors.textSecondary }]}>/ {target}</Text>
          </View>
          <View style={[styles.progressBar, { backgroundColor: theme.colors.background }]}>
            <View 
              style={[
                styles.progressFill, 
                { 
                  backgroundColor: color, 
                  width: `${percentage}%` 
                }
              ]} 
            />
          </View>
          <Text style={[styles.progressPercentage, { color: color }]}>{percentage.toFixed(0)}%</Text>
        </View>
      </View>
    );
  };

  const renderTrendCard = (title: string, data: Array<{ date: string; value: number }>, icon: string, color: string) => (
    <View style={[styles.trendCard, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.trendHeader}>
        <Icon name={icon} size={20} color={color} />
        <Text style={[styles.trendTitle, { color: theme.colors.textPrimary }]}>{title}</Text>
      </View>
      <View style={styles.trendContent}>
        {data.map((item, index) => (
          <View key={index} style={styles.trendItem}>
            <Text style={[styles.trendDate, { color: theme.colors.textSecondary }]}>{item.date}</Text>
            <Text style={[styles.trendValue, { color: theme.colors.textPrimary }]}>{item.value}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderPersonalAnalytics = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Personal Impact Metrics */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Personal Impact</Text>
        <View style={styles.metricsGrid}>
          {renderMetricCard(
            'Total Donations',
            '24',
            'This month',
            'gift',
            '#4CAF50'
          )}
          {renderMetricCard(
            'People Helped',
            '156',
            'Lifetime',
            'account-group',
            '#2196F3'
          )}
          {renderMetricCard(
            'Carbon Saved',
            '45.2 kg',
            'CO2 equivalent',
            'leaf',
            '#8BC34A'
          )}
          {renderMetricCard(
            'Money Saved',
            '$1,234',
            'Community value',
            'currency-usd',
            '#FF9800'
          )}
        </View>
      </View>

      {/* Progress Tracking */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Monthly Goals</Text>
        <View style={styles.progressGrid}>
          {renderProgressCard(
            'Donations Goal',
            24,
            30,
            'gift',
            '#4CAF50'
          )}
          {renderProgressCard(
            'Volunteer Hours',
            12.5,
            20,
            'clock',
            '#2196F3'
          )}
          {renderProgressCard(
            'Community Rating',
            4.8,
            5.0,
            'star',
            '#FF9800'
          )}
        </View>
      </View>

      {/* Activity Trends */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Activity Trends</Text>
        <View style={styles.trendsGrid}>
          {renderTrendCard(
            'Weekly Donations',
            [
              { date: 'Mon', value: 3 },
              { date: 'Tue', value: 5 },
              { date: 'Wed', value: 2 },
              { date: 'Thu', value: 4 },
              { date: 'Fri', value: 6 },
              { date: 'Sat', value: 3 },
              { date: 'Sun', value: 1 },
            ],
            'trending-up',
            '#4CAF50'
          )}
        </View>
      </View>

      {/* Achievements */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Recent Achievements</Text>
        <View style={styles.achievementsList}>
          {[
            { title: 'First Donation', description: 'Made your first food donation', icon: 'trophy', color: '#FFD700' },
            { title: 'Helping Hand', description: 'Helped 10 people in need', icon: 'hand-heart', color: '#FF6B6B' },
            { title: 'Consistent Donor', description: 'Donated for 7 days straight', icon: 'fire', color: '#FF9800' },
          ].map((achievement, index) => (
            <View key={index} style={[styles.achievementCard, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.achievementIcon, { backgroundColor: achievement.color + '20' }]}>
                <Icon name={achievement.icon} size={24} color={achievement.color} />
              </View>
              <View style={styles.achievementContent}>
                <Text style={[styles.achievementTitle, { color: theme.colors.textPrimary }]}>
                  {achievement.title}
                </Text>
                <Text style={[styles.achievementDescription, { color: theme.colors.textSecondary }]}>
                  {achievement.description}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderCommunityAnalytics = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Community Overview */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Community Overview</Text>
        <View style={styles.metricsGrid}>
          {renderMetricCard(
            'Active Members',
            '1,234',
            'This month',
            'account-group',
            '#2196F3'
          )}
          {renderMetricCard(
            'Total Donations',
            '5,678',
            'This month',
            'gift',
            '#4CAF50'
          )}
          {renderMetricCard(
            'People Helped',
            '2,345',
            'This month',
            'heart',
            '#FF6B6B'
          )}
          {renderMetricCard(
            'Community Rating',
            '4.7',
            'Average',
            'star',
            '#FF9800'
          )}
        </View>
      </View>

      {/* Top Contributors */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Top Contributors</Text>
        <View style={styles.contributorsList}>
          {[
            { name: 'Sarah Johnson', donations: 45, impact: 234, avatar: 'S' },
            { name: 'Mike Chen', donations: 38, impact: 189, avatar: 'M' },
            { name: 'Emma Rodriguez', donations: 32, impact: 156, avatar: 'E' },
          ].map((contributor, index) => (
            <View key={index} style={[styles.contributorCard, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.contributorAvatar, { backgroundColor: theme.colors.primary + '20' }]}>
                <Text style={[styles.contributorAvatarText, { color: theme.colors.primary }]}>
                  {contributor.avatar}
                </Text>
              </View>
              <View style={styles.contributorContent}>
                <Text style={[styles.contributorName, { color: theme.colors.textPrimary }]}>
                  {contributor.name}
                </Text>
                <Text style={[styles.contributorStats, { color: theme.colors.textSecondary }]}>
                  {contributor.donations} donations • {contributor.impact} people helped
                </Text>
              </View>
              <View style={styles.contributorRank}>
                <Text style={[styles.contributorRankText, { color: theme.colors.primary }]}>
                  #{index + 1}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderPlatformAnalytics = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Platform Overview */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Platform Overview</Text>
        <View style={styles.metricsGrid}>
          {renderMetricCard(
            'Total Users',
            '12,345',
            'Registered',
            'account-multiple',
            '#2196F3'
          )}
          {renderMetricCard(
            'Total Donations',
            '45,678',
            'All time',
            'gift',
            '#4CAF50'
          )}
          {renderMetricCard(
            'Success Rate',
            '94.2%',
            'Completed claims',
            'check-circle',
            '#8BC34A'
          )}
          {renderMetricCard(
            'Active Communities',
            '156',
            'Local groups',
            'map-marker-group',
            '#FF9800'
          )}
        </View>
      </View>

      {/* Performance Metrics */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>Performance Metrics</Text>
        <View style={styles.progressGrid}>
          {renderProgressCard(
            'User Growth',
            1234,
            1500,
            'account-plus',
            '#2196F3'
          )}
          {renderProgressCard(
            'Donation Growth',
            4567,
            5000,
            'gift',
            '#4CAF50'
          )}
          {renderProgressCard(
            'Community Engagement',
            78.5,
            85,
            'account-group',
            '#FF9800'
          )}
        </View>
      </View>
    </ScrollView>
  );

  const renderTabHeader = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'personal' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('personal')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'personal' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Personal
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'community' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('community')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'community' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Community
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'platform' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('platform')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'platform' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Platform
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'personal':
        return renderPersonalAnalytics();
      case 'community':
        return renderCommunityAnalytics();
      case 'platform':
        return renderPlatformAnalytics();
      default:
        return renderPersonalAnalytics();
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Analytics Dashboard
          </Text>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate('AnalyticsSettings' as never)}
          >
            <Icon name="cog" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {renderTabHeader()}
      </View>

      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: (width - 60) / 2,
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  metricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  metricContent: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  metricTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
    textAlign: 'center',
  },
  metricSubtitle: {
    fontSize: 12,
    textAlign: 'center',
  },
  progressGrid: {
    gap: 12,
  },
  progressCard: {
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  progressContent: {
    alignItems: 'center',
  },
  progressStats: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  progressValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  progressTarget: {
    fontSize: 16,
  },
  progressBar: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: '600',
  },
  trendsGrid: {
    gap: 12,
  },
  trendCard: {
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  trendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  trendTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  trendContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trendItem: {
    alignItems: 'center',
  },
  trendDate: {
    fontSize: 12,
    marginBottom: 4,
  },
  trendValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  achievementsList: {
    gap: 12,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 14,
  },
  contributorsList: {
    gap: 12,
  },
  contributorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  contributorAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  contributorAvatarText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  contributorContent: {
    flex: 1,
  },
  contributorName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  contributorStats: {
    fontSize: 14,
  },
  contributorRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contributorRankText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default EnhancedAnalyticsScreen; 