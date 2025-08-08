import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { usePickups } from '../../hooks/usePickups';
import { useNavigation } from '@react-navigation/native';
import { PickupAssignment, PickupStatus } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FlashList } from '@shopify/flash-list';

const PickupListScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { pickups, loading, error, stats, refreshPickups } = usePickups();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshPickups();
    setRefreshing(false);
  }, [refreshPickups]);

  const getStatusColor = (status: PickupStatus) => {
    switch (status) {
      case 'ASSIGNED':
        return '#FF9800';
      case 'ACCEPTED':
        return '#2196F3';
      case 'EN_ROUTE':
        return '#9C27B0';
      case 'ARRIVED':
        return '#FF5722';
      case 'PICKED_UP':
        return '#4CAF50';
      case 'DELIVERED':
        return '#4CAF50';
      case 'COMPLETED':
        return '#4CAF50';
      case 'CANCELLED':
        return '#F44336';
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: PickupStatus) => {
    switch (status) {
      case 'ASSIGNED':
        return 'clock-outline';
      case 'ACCEPTED':
        return 'check-circle-outline';
      case 'EN_ROUTE':
        return 'truck-delivery';
      case 'ARRIVED':
        return 'map-marker-check';
      case 'PICKED_UP':
        return 'package-variant';
      case 'DELIVERED':
        return 'package-variant-check';
      case 'COMPLETED':
        return 'check-circle';
      case 'CANCELLED':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderPickupItem = ({ item }: { item: PickupAssignment }) => (
    <TouchableOpacity
      style={[styles.pickupCard, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('PickupDetails' as never, { pickupId: item.id } as never)}
    >
      <View style={styles.pickupHeader}>
        <View style={styles.pickupInfo}>
          <Text style={[styles.pickupTitle, { color: theme.colors.textPrimary }]}>
            {item.claim.donation.title}
          </Text>
          <Text style={[styles.pickupSubtitle, { color: theme.colors.textSecondary }]}>
            {item.claim.confirmedQuantity || item.claim.requestedQuantity} {item.claim.donation.unit}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Icon 
            name={getStatusIcon(item.status)} 
            size={16} 
            color={getStatusColor(item.status)} 
          />
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.replace('_', ' ')}
          </Text>
        </View>
      </View>

      <View style={styles.pickupDetails}>
        <View style={styles.detailRow}>
          <Icon name="map-marker" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            {item.claim?.donation?.pickupAddress ? 
              `${item.claim.donation.pickupAddress.street || ''}, ${item.claim.donation.pickupAddress.city || ''}`.replace(/^,\s*|,\s*$/, '') || 'Location not specified' :
              'Location not specified'
            }
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Icon name="calendar" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            Assigned: {formatDate(item.assignedAt)} at {formatTime(item.assignedAt)}
          </Text>
        </View>

        {item.volunteer?.profile && (
          <View style={styles.detailRow}>
            <Icon name="account" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              Volunteer: {[item.volunteer.profile.firstName, item.volunteer.profile.lastName].filter(Boolean).join(' ') || 'Unknown'}
            </Text>
          </View>
        )}

        {item.estimatedDistance && (
          <View style={styles.detailRow}>
            <Icon name="map-marker-distance" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              Distance: {item.estimatedDistance.toFixed(1)} km
            </Text>
          </View>
        )}
      </View>

      <View style={styles.pickupActions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('PickupDetails' as never, { pickupId: item.id } as never)}
        >
          <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
            View Details
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="truck-delivery" size={64} color={theme.colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
        No Pickup Assignments
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
        You don't have any pickup assignments yet
      </Text>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorState}>
      <Icon name="alert-circle" size={64} color={theme.colors.error} />
      <Text style={[styles.errorTitle, { color: theme.colors.textPrimary }]}>
        Something went wrong
      </Text>
      <Text style={[styles.errorSubtitle, { color: theme.colors.textSecondary }]}>
        {error}
      </Text>
      <TouchableOpacity
        style={[styles.errorButton, { backgroundColor: theme.colors.primary }]}
        onPress={refreshPickups}
      >
        <Text style={[styles.errorButtonText, { color: '#FFFFFF' }]}>
          Try Again
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Pickup Assignments
          </Text>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate('PickupMap' as never)}
          >
            <Icon name="map" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        {stats && (
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {stats.totalPickups}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Total Pickups
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: '#4CAF50' }]}>
                {stats.completedPickups}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Completed
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: '#FF9800' }]}>
                {stats.assignedPickups}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Assigned
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Pickup List */}
      {error ? (
        renderErrorState()
      ) : (
        <FlashList
          data={pickups}
          renderItem={renderPickupItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={200}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[theme.colors.primary]}
              tintColor={theme.colors.primary}
            />
          }
          ListEmptyComponent={renderEmptyState}
        />
      )}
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
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    flex: 1,
    marginHorizontal: 5,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  pickupCard: {
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  pickupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  pickupInfo: {
    flex: 1,
    marginRight: 12,
  },
  pickupTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  pickupSubtitle: {
    fontSize: 14,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  pickupDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailText: {
    fontSize: 14,
    marginLeft: 8,
  },
  pickupActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  errorButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  errorButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PickupListScreen; 