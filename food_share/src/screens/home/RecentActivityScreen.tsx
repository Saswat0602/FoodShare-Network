import React, { useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  StatusBar,
  Dimensions
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';
import { getStatusColor, getStatusIcon } from '../../data/activities';
import { useRealTimeData } from '../../hooks/useRealTimeData';

const { height } = Dimensions.get('window');

const filters = [
  { key: 'all', label: 'All', icon: 'list' },
  { key: 'donation', label: 'Donations', icon: 'gift' },
  { key: 'pickup', label: 'Pickups', icon: 'truck' },
  { key: 'claim', label: 'Claims', icon: 'check-circle' },
  { key: 'delivery', label: 'Deliveries', icon: 'shipping-fast' },
];

const RecentActivityScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const { activities, loading, error, refreshData } = useRealTimeData();

  const filteredActivities = selectedFilter === 'all' 
    ? activities 
    : activities.filter(activity => activity.type === selectedFilter);

  const renderActivityItem = ({ item, index }: { item: any; index: number }) => (
    <View style={[
      styles.activityItem,
      { backgroundColor: theme.colors.surface },
      index < filteredActivities.length - 1 && { borderBottomWidth: 1, borderBottomColor: '#F0F0F0' }
    ]}>
      <View style={[styles.activityIcon, { backgroundColor: getStatusColor(item.status) + '15' }]}> 
        <Icon name={getStatusIcon(item.status)} size={22} color={getStatusColor(item.status)} />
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
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}> 
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}> 
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={20} color={theme.colors.textPrimary} />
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
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              style={[
                styles.filterButton,
                { backgroundColor: selectedFilter === filter.key ? theme.colors.primary : theme.colors.surface },
                selectedFilter === filter.key && { elevation: 2 }
              ]}
              onPress={() => setSelectedFilter(filter.key)}
              activeOpacity={0.7}
            >
              <Icon 
                name={filter.icon} 
                size={16} 
                color={selectedFilter === filter.key ? theme.colors.onPrimary : theme.colors.textSecondary} 
              />
              <Text style={[
                styles.filterText,
                { color: selectedFilter === filter.key ? theme.colors.onPrimary : theme.colors.textSecondary }
              ]}>
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      {/* Activity List */}
      <View style={[styles.listContainer, { maxHeight: height * 0.7 }]}> 
        <FlashList
          data={filteredActivities}
          renderItem={renderActivityItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={80}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Icon name="inbox" size={48} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No activities found</Text>
            </View>
          }
        />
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
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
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
  },
});

export default RecentActivityScreen; 