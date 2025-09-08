import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useUserStats } from '../../hooks/useUserStats';
import { getStatusColor, getStatusIcon } from '../../data/activities';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const { height } = Dimensions.get('window');

const RecentActivityScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Get real user stats data
  const { 
    recentActivity,
    isLoading: statsLoading, 
    error: statsError,
    refetch: refetchStats
  } = useUserStats();

  useEffect(() => {
    if (recentActivity && recentActivity.length > 0) {
      // Transform the real data to match the expected format
      const transformedActivities = recentActivity.map((item) => ({
        id: item.id,
        title: item.title,
        description: `You ${item.type === 'donation' ? 'created a donation' : 'made a claim'}`,
        time: new Date(item.date).toLocaleDateString(),
        status: 'completed',
        type: item.type,
        icon: item.type === 'donation' ? 'gift' : 'check-circle',
        date: item.date
      }));
      setActivities(transformedActivities);
    } else {
      setActivities([]);
    }
  }, [recentActivity]);

  const refreshData = () => {
    setLoading(true);
    refetchStats().finally(() => {
      setLoading(false);
    });
  };

  const renderActivityItem = ({ item, index }: { item: any; index: number }) => (
    <View style={[
      styles.activityItem,
      { backgroundColor: theme.colors.surface },
      index < activities.length - 1 && { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }
    ]}>
      <View style={[
        styles.activityIcon, 
        { backgroundColor: (item.type === 'donation' ? '#4CAF50' : '#2196F3') + '20' }
      ]}>
        <MaterialCommunityIcons 
          name={item.type === 'donation' ? 'gift' : 'check-circle'} 
          size={22} 
          color={item.type === 'donation' ? '#4CAF50' : '#2196F3'} 
        />
      </View>
      <View style={styles.activityContent}>
        <Text style={[styles.activityTitle, { color: theme.colors.textPrimary }]}>
          {item.title}
        </Text>
        <Text style={[styles.activityDescription, { color: theme.colors.textSecondary }]}>
          {item.description}
        </Text>
        <Text style={[styles.activityTime, { color: theme.colors.textSecondary }]}>
          {item.time}
        </Text>
      </View>
      <View style={[
        styles.statusBadge, 
        { backgroundColor: (item.type === 'donation' ? '#4CAF50' : '#2196F3') + '20' }
      ]}>
        <Text style={[
          styles.statusText, 
          { color: item.type === 'donation' ? '#4CAF50' : '#2196F3' }
        ]}>
          {item.type}
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: 16 }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialIcons name="arrow-back" size={20} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>Recent Activity</Text>
          <View style={styles.headerSpacer} />
        </View>
      </View>
      {/* Filters */}
      <View style={styles.filtersContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersScroll}
        >
          {/* Filters are removed as per the edit hint */}
        </ScrollView>
      </View>
      {/* Activity List */}
      <View style={[styles.listContainer, { maxHeight: height * 0.7 }]}>
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={loading}
              onRefresh={refreshData}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
          contentContainerStyle={styles.listContent}
        >
          {statsError ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="alert-circle" size={48} color={theme.colors.error} />
              <Text style={[styles.emptyText, { color: theme.colors.error }]}>
                Failed to load activities
              </Text>
              <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
                onPress={refreshData}
              >
                <Text style={[styles.retryButtonText, { color: theme.colors.onPrimary }]}>
                  Retry
                </Text>
              </TouchableOpacity>
            </View>
          ) : statsLoading ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="loading" size={48} color={theme.colors.primary} />
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                Loading activities...
              </Text>
            </View>
          ) : activities.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="history" size={48} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
                No activities found
              </Text>
            </View>
          ) : (
            activities.map((item, index) => renderActivityItem({ item, index }))
          )}
        </ScrollView>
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
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 16,
  },
  headerSpacer: {
    width: 40,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  filtersScroll: {
    paddingRight: 20,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  filterText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingBottom: 20,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 14,
    marginBottom: 8,
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 2,
  },
  activityDescription: {
    fontSize: 14,
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 15,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 16,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 16,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});

export default RecentActivityScreen; 