import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useClaims } from '../../hooks/useClaims';
import { useNavigation } from '@react-navigation/native';
import { Claim, ClaimStatus } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FlashList } from '@shopify/flash-list';

const ClaimsListScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { getUserClaims, isLoading, error } = useClaims();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'my-claims' | 'donor-claims'>('my-claims');

  const loadClaims = useCallback(async () => {
    const role = activeTab === 'my-claims' ? 'claimant' : 'donor';
    const fetchedClaims = await getUserClaims(role);
    setClaims(fetchedClaims);
  }, [activeTab, getUserClaims]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadClaims();
    setRefreshing(false);
  }, [loadClaims]);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const getStatusColor = (status: ClaimStatus) => {
    switch (status) {
      case 'PENDING':
        return '#FF9800';
      case 'CONFIRMED':
        return '#2196F3';
      case 'SCHEDULED':
        return '#9C27B0';
      case 'IN_TRANSIT':
        return '#673AB7';
      case 'DELIVERED':
        return '#FF5722';
      case 'COMPLETED':
        return '#4CAF50';
      case 'CANCELLED':
        return '#F44336';
      case 'EXPIRED':
        return '#757575';
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: ClaimStatus) => {
    switch (status) {
      case 'PENDING':
        return 'clock-outline';
      case 'CONFIRMED':
        return 'check-circle-outline';
      case 'SCHEDULED':
        return 'calendar-clock';
      case 'IN_TRANSIT':
        return 'truck-delivery';
      case 'DELIVERED':
        return 'truck-delivery';
      case 'COMPLETED':
        return 'check-circle';
      case 'CANCELLED':
        return 'close-circle';
      case 'EXPIRED':
        return 'alert-circle';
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

  const renderClaimItem = ({ item }: { item: Claim }) => (
    <TouchableOpacity
      style={[styles.claimCard, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('ClaimDetails' as never, { claimId: item.id } as never)}
    >
      <View style={styles.claimHeader}>
        <View style={styles.claimInfo}>
          <Text style={[styles.claimTitle, { color: theme.colors.textPrimary }]}>
            {item.donation.title}
          </Text>
          <Text style={[styles.claimSubtitle, { color: theme.colors.textSecondary }]}>
            {item.confirmedQuantity || item.requestedQuantity} lbs
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Icon 
            name={getStatusIcon(item.status)} 
            size={16} 
            color={getStatusColor(item.status)} 
          />
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.claimDetails}>
        {/* Role-specific information */}
        {activeTab === 'my-claims' && (
          <View style={styles.detailRow}>
            <Icon name="account" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              Donor: {item.donation.donor?.profile?.displayName || 'Unknown'}
            </Text>
          </View>
        )}
        
        {activeTab === 'donor-claims' && (
          <View style={styles.detailRow}>
            <Icon name="account" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              Claimant: {item.claimant?.profile?.displayName || 'Unknown'}
            </Text>
          </View>
        )}

        <View style={styles.detailRow}>
          <Icon name="map-marker" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            {item.donation.address ?
              `${item.donation.address.street}, ${item.donation.address.city}` :
              'Location not specified'
            }
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Icon name="calendar" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            Created: {formatDate(item.createdAt)}
          </Text>
        </View>

        {item.scheduledPickupTime && (
          <View style={styles.detailRow}>
            <Icon name="clock" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              Pickup: {formatDate(item.scheduledPickupTime)}
            </Text>
          </View>
        )}

        {/* Show notes if available */}
        {item.notes && (
          <View style={styles.detailRow}>
            <Icon name="note-text" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]} numberOfLines={2}>
              {item.notes}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.claimActions}>
        {activeTab === 'donor-claims' && item.status === 'PENDING' ? (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('DonorClaimManagement' as never, { claimId: item.id } as never)}
          >
            <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
              Manage Claim
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('ClaimDetails' as never, { claimId: item.id } as never)}
          >
            <Text style={[styles.actionButtonText, { color: '#FFFFFF' }]}>
              View Details
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="package-variant" size={64} color={theme.colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
        No Claims Yet
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
        Start by browsing available donations and making claims
      </Text>
      <TouchableOpacity
        style={[styles.emptyButton, { backgroundColor: theme.colors.primary }]}
        onPress={() => navigation.navigate('DonationsList' as never)}
      >
        <Text style={[styles.emptyButtonText, { color: '#FFFFFF' }]}>
          Browse Donations
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorState}>
      <Icon name="alert-circle" size={64} color={theme.colors.error} />
      <Text style={[styles.errorTitle, { color: theme.colors.textPrimary }]}>
        Something went wrong
      </Text>
      <Text style={[styles.errorSubtitle, { color: theme.colors.textSecondary }]}>
        {error ? (typeof error === 'string' ? error : 'An error occurred') : 'An error occurred'}
      </Text>
      <TouchableOpacity
        style={[styles.errorButton, { backgroundColor: theme.colors.primary }]}
        onPress={onRefresh}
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
            Claims Management
          </Text>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate('CreateClaim' as never)}
          >
            <Icon name="plus" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Role-based Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'my-claims' && styles.activeTab,
              { backgroundColor: activeTab === 'my-claims' ? theme.colors.primary : theme.colors.surface }
            ]}
            onPress={() => setActiveTab('my-claims')}
          >
            <Icon 
              name="account" 
              size={20} 
              color={activeTab === 'my-claims' ? '#FFFFFF' : theme.colors.textSecondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === 'my-claims' ? '#FFFFFF' : theme.colors.textSecondary }
            ]}>
              My Claims
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'donor-claims' && styles.activeTab,
              { backgroundColor: activeTab === 'donor-claims' ? theme.colors.primary : theme.colors.surface }
            ]}
            onPress={() => setActiveTab('donor-claims')}
          >
            <Icon 
              name="heart" 
              size={20} 
              color={activeTab === 'donor-claims' ? '#FFFFFF' : theme.colors.textSecondary} 
            />
            <Text style={[
              styles.tabText,
              { color: activeTab === 'donor-claims' ? '#FFFFFF' : theme.colors.textSecondary }
            ]}>
              Donor Requests
            </Text>
          </TouchableOpacity>
        </View>

        {/* Stats - removed for now since stats not available in RTK Query */}
        {false && (
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                0
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Total Claims
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: '#4CAF50' }]}>
                0
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Completed
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: '#FF9800' }]}>
                0
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Pending
              </Text>
            </View>
          </View>
        )}
      </View>

      {/* Claims List */}
      {error ? (
        renderErrorState()
      ) : (
        <FlashList
          data={claims}
          renderItem={renderClaimItem}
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
  tabContainer: {
    flexDirection: 'row',
    marginTop: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  activeTab: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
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
  claimCard: {
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  claimHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  claimInfo: {
    flex: 1,
    marginRight: 12,
  },
  claimTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  claimSubtitle: {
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
  claimDetails: {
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
  claimActions: {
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
  manageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  manageButtonText: {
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
  emptyButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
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

export default ClaimsListScreen; 