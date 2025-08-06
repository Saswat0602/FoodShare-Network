import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  FlatList
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useProfile } from '../../hooks/useProfile';
import { useDonations } from '../../hooks/useDonations';
import { usePickups } from '../../hooks/usePickups';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import { getRecentActivities, getStatusColor, getStatusIcon } from '../../data/activities';

const { width, height } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const profile = useProfile();
  const { donations } = useDonations();
  const { pickups } = usePickups();
  const user = profile.user;
  const role = user?.role;

  // Role-based stats
  const getStats = () => {
    if (role === 'donor') {
      const myDonations = donations.filter(d => d.donorId === user?.id);
      return [
        { label: 'Active Donations', value: myDonations.length, icon: 'gift', color: '#4CAF50', bgColor: '#E8F5E8' },
        { label: 'Total Impact', value: `${myDonations.length * 10}kg`, icon: 'leaf', color: '#8BC34A', bgColor: '#F1F8E9' },
        { label: 'Rating', value: user?.rating?.toFixed(1) || '0.0', icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    } else if (role === 'recipient' || role === 'organization') {
      const myClaims = pickups.filter(p => p.charityId === user?.id);
      return [
        { label: 'Claimed Items', value: myClaims.length, icon: 'check-circle', color: '#2196F3', bgColor: '#E3F2FD' },
        { label: 'Pending Pickups', value: myClaims.filter(p => p.status === 'scheduled').length, icon: 'clock-o', color: '#FF9800', bgColor: '#FFF3E0' },
        { label: 'Impact Score', value: user?.rating?.toFixed(1) || '0.0', icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    } else {
      const myPickups = pickups.filter(p => p.volunteerId === user?.id);
      return [
        { label: 'Available Pickups', value: pickups.filter(p => p.status === 'scheduled').length, icon: 'truck', color: '#9C27B0', bgColor: '#F3E5F5' },
        { label: 'Completed', value: myPickups.filter(p => p.status === 'delivered').length, icon: 'check-circle', color: '#4CAF50', bgColor: '#E8F5E8' },
        { label: 'Rating', value: user?.rating?.toFixed(1) || '0.0', icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    }
  };

  const getQuickActions = () => {
    if (role === 'donor') {
      return [
        { label: 'Create Donation', icon: 'plus', action: () => navigation.navigate('CreateDonation' as never), color: '#4CAF50' },
        { label: 'View Analytics', icon: 'bar-chart', action: () => console.log('Analytics'), color: '#2196F3' },
        { label: 'Donation History', icon: 'history', action: () => navigation.navigate('DonationsList' as never), color: '#FF9800' },
      ];
    } else if (role === 'recipient' || role === 'organization') {
      return [
        { label: 'Browse Donations', icon: 'gift', action: () => navigation.navigate('DonationsList' as never), color: '#4CAF50' },
        { label: 'Pickup Schedule', icon: 'calendar', action: () => navigation.navigate('ScheduleOverview' as never), color: '#2196F3' },
        { label: 'Impact Report', icon: 'bar-chart', action: () => console.log('Impact Report'), color: '#FF9800' },
      ];
    } else {
      return [
        { label: 'Accept Pickup', icon: 'truck', action: () => console.log('Accept Pickup'), color: '#9C27B0' },
        { label: 'Route Planner', icon: 'map-marker', action: () => console.log('Route Planner'), color: '#2196F3' },
        { label: 'Earnings', icon: 'dollar', action: () => console.log('Earnings'), color: '#4CAF50' },
      ];
    }
  };

  // Use shared data for recent activity
  const recentActivity = getRecentActivities().slice(0, 15);
  console.log('Dashboard recentActivity:', recentActivity);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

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
            ListEmptyComponent={
              <View style={{ alignItems: 'center', padding: 32 }}>
                <Icon name="inbox" size={40} color={theme.colors.textSecondary} />
                <Text style={{ color: theme.colors.textSecondary, marginTop: 12 }}>No recent activity.</Text>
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
