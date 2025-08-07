import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  FlatList,
  RefreshControl
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useProfile } from '../../hooks/useProfile';
import { useRealTimeData } from '../../hooks/useRealTimeData';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import { getStatusColor, getStatusIcon } from '../../data/activities';

const { width, height } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const profile = useProfile();
  const { 
    activities, 
    analytics, 
    achievements, 
    badges, 
    streaks,
    loading,
    error,
    refreshData 
  } = useRealTimeData();
  const user = profile.user;
  const role = user?.role;

  // Role-based stats with real-time data
  const getStats = () => {
    if (!analytics) {
      return [
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
      ];
    }

    if (role === 'donor') {
      return [
        { label: 'Total Donations', value: analytics.totalDonations.toString(), icon: 'gift', color: '#4CAF50', bgColor: '#E8F5E8' },
        { label: 'Carbon Saved', value: `${analytics.totalCarbonSaved.toFixed(1)}kg`, icon: 'leaf', color: '#8BC34A', bgColor: '#F1F8E9' },
        { label: 'Rating', value: analytics.averageRating.toFixed(1), icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    } else if (role === 'charity') {
      return [
        { label: 'Total Claims', value: analytics.totalClaims.toString(), icon: 'check-circle', color: '#2196F3', bgColor: '#E3F2FD' },
        { label: 'People Helped', value: analytics.totalPeopleHelped.toString(), icon: 'users', color: '#FF9800', bgColor: '#FFF3E0' },
        { label: 'Impact Score', value: analytics.impactScore.toFixed(1), icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    } else {
      return [
        { label: 'Volunteer Hours', value: analytics.totalVolunteerHours.toFixed(1), icon: 'heart', color: '#9C27B0', bgColor: '#F3E5F5' },
        { label: 'Total Points', value: analytics.totalPoints.toString(), icon: 'star', color: '#4CAF50', bgColor: '#E8F5E8' },
        { label: 'Rating', value: analytics.averageRating.toFixed(1), icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    }
  };

  const getQuickActions = () => {
    if (role === 'donor') {
      return [
        { label: 'Create Donation', icon: 'plus', action: () => navigation.navigate('CreateDonation' as never), color: '#4CAF50' },
        { label: 'View Analytics', icon: 'bar-chart', action: () => navigation.navigate('Analytics' as never), color: '#2196F3' },
        { label: 'My Donations', icon: 'history', action: () => navigation.navigate('MyDonations' as never), color: '#FF9800' },
      ];
    } else if (role === 'charity') {
      return [
        { label: 'Browse Donations', icon: 'gift', action: () => navigation.navigate('DonationsList' as never), color: '#4CAF50' },
        { label: 'Pickup Schedule', icon: 'calendar', action: () => navigation.navigate('ScheduleOverview' as never), color: '#2196F3' },
        { label: 'My Claims', icon: 'check-circle', action: () => navigation.navigate('MyClaims' as never), color: '#FF9800' },
      ];
    } else {
      return [
        { label: 'Available Pickups', icon: 'truck', action: () => navigation.navigate('Pickups' as never), color: '#9C27B0' },
        { label: 'Route Planner', icon: 'map-marker', action: () => navigation.navigate('RoutePlanner' as never), color: '#2196F3' },
        { label: 'Volunteer Hours', icon: 'heart', action: () => navigation.navigate('VolunteerHours' as never), color: '#4CAF50' },
      ];
    }
  };

  // Use real-time activities data
  const recentActivity = activities.slice(0, 15);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Error Display */}
      {error && (
        <View style={[styles.errorContainer, { backgroundColor: theme.colors.error + '10' }]}>
          <Icon name="exclamation-triangle" size={16} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.error }]}>
            {error}
          </Text>
          <TouchableOpacity onPress={refreshData}>
            <Icon name="refresh" size={16} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      )}

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerContent}>
          <View>
            <Text style={[styles.greeting, { color: theme.colors.textSecondary }]}>
              Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}
            </Text>
            <Text style={[styles.userName, { color: theme.colors.textPrimary }]}>
              {`${user?.profile?.firstName || ''} ${user?.profile?.lastName || ''}`.trim() || 'User'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.profileButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('Profile' as never)}
          >
            <Icon name="user" size={18} color={theme.colors.onPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        {getStats().map((stat, index) => (
          <View key={stat.label} style={[styles.statCard, { backgroundColor: stat.bgColor }]}>
            <View style={[styles.statIcon, { backgroundColor: stat.color + '20' }]}>
              <Icon name={stat.icon} size={20} color={stat.color} />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
              {stat.value}
            </Text>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Quick Actions
        </Text>
        <View style={styles.quickActionsContainer}>
          {getQuickActions().map((action, index) => (
            <TouchableOpacity
              key={action.label}
              style={[styles.quickAction, { backgroundColor: theme.colors.surface }]}
              onPress={action.action}
              activeOpacity={0.7}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: action.color + '15' }]}>
                <Icon name={action.icon} size={18} color={action.color} />
              </View>
              <Text style={[styles.quickActionText, { color: theme.colors.textPrimary }]}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Recent Activity
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('RecentActivity' as never)}>
            <Text style={[styles.seeAllText, { color: theme.colors.primary }]}>
              See All
            </Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.activityContainer, { backgroundColor: theme.colors.surface, minHeight: 420, maxHeight: height * 0.6, paddingHorizontal: 8, paddingVertical: 8 }]}>
          <FlashList
            data={recentActivity}
            renderItem={({ item, index }) => (
              <View key={item.id} style={[
                styles.activityItem,
                index < recentActivity.length - 1 && { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }
              ]}>
                <View style={[styles.activityIcon, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                  <Icon name={getStatusIcon(item.status)} size={24} color={getStatusColor(item.status)} />
                </View>
                <View style={styles.activityContent}>
                  <Text style={[styles.activityTitle, { color: theme.colors.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[styles.activityTime, { color: theme.colors.textSecondary }]}>
                    {item.time}
                  </Text>
                  {item.description && (
                    <Text style={[styles.activityDescription, { color: theme.colors.textSecondary }]}>
                      {item.description}
                    </Text>
                  )}
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                  <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                    {item.status.replace('_', ' ')}
                  </Text>
                </View>
              </View>
            )}
            keyExtractor={item => item.id}
            estimatedItemSize={80}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={refreshData}
                colors={[theme.colors.primary]}
                tintColor={theme.colors.primary}
              />
            }
            ListEmptyComponent={
              <View style={{ alignItems: 'center', padding: 32 }}>
                <Icon name="inbox" size={40} color={theme.colors.textSecondary} />
                <Text style={{ color: theme.colors.textSecondary, marginTop: 12 }}>
                  {loading ? 'Loading activities...' : 'No recent activity.'}
                </Text>
              </View>
            }
            style={styles.activityFlashList}
            contentContainerStyle={{ paddingBottom: 8 }}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 20,
    marginTop: 8,
    borderRadius: 8,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  profileButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    marginHorizontal: 4,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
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
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    textAlign: 'center',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  quickActionsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionText: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
  activityContainer: {
    borderRadius: 22,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    marginTop: 8,
    marginBottom: 16,
    backgroundColor: '#fff', // fallback, will be overridden by theme
    minHeight: 80,
    maxHeight: height * 0.6,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  activityFlashList: {
    flexGrow: 0,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
  },
  activityIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 18,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 15,
  },
  activityDescription: {
    fontSize: 13,
    marginTop: 2,
    fontStyle: 'italic',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
});

export default DashboardScreen;
