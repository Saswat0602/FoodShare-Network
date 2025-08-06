import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { useProfile } from '../../hooks/useProfile';
import Header from '../../components/common/Header';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import { ClaimFilters } from '../../services/userService';
import styles from './MyClaimsScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';

const MyClaimsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {
    claims,
    claimsPagination,
    loading,
    error,
    fetchClaims,
    loadMoreClaims,
    refreshData,
  } = useProfile();

  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Filter options
  const filterOptions = [
    { key: 'all', label: 'All', icon: 'list' },
    { key: 'PENDING', label: 'Pending', icon: 'schedule' },
    { key: 'CONFIRMED', label: 'Confirmed', icon: 'check-circle' },
    { key: 'SCHEDULED', label: 'Scheduled', icon: 'event' },
    { key: 'COMPLETED', label: 'Completed', icon: 'done' },
    { key: 'CANCELLED', label: 'Cancelled', icon: 'cancel' },
  ];

  // Load claims with filter
  const loadClaims = async (filter: string = 'all') => {
    const filters: ClaimFilters = {};
    if (filter !== 'all') {
      filters.status = filter;
    }
    await fetchClaims(filters);
  };

  // Handle filter change
  const handleFilterChange = async (filter: string) => {
    setSelectedFilter(filter);
    await loadClaims(filter);
  };

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  // Handle load more
  const handleLoadMore = async () => {
    if (!loading && claimsPagination.page < claimsPagination.totalPages) {
      const filters: ClaimFilters = {};
      if (selectedFilter !== 'all') {
        filters.status = selectedFilter;
      }
      await loadMoreClaims(filters);
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    const statusColors: { [key: string]: string } = {
      PENDING: theme.colors.warning,
      CONFIRMED: theme.colors.info,
      SCHEDULED: theme.colors.primary,
      COMPLETED: theme.colors.success,
      CANCELLED: theme.colors.error,
    };
    return statusColors[status] || theme.colors.textSecondary;
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Render claim item
  const renderClaimItem = ({ item }: { item: any }) => {
    const donation = item.donation;
    const donor = donation?.donor;
    const pickupAssignments = item.pickupAssignments || [];

    return (
      <Card style={styles.claimCard}>
        <View style={styles.claimHeader}>
          <View style={styles.claimTitleContainer}>
            <Text style={[styles.claimTitle, { color: theme.colors.textPrimary }]}>
              {donation?.title}
            </Text>
            <StatusBadge
              status={item.status}
            />
          </View>
          <Text style={[styles.claimDate, { color: theme.colors.textSecondary }]}>
            {formatDate(item.createdAt)}
          </Text>
        </View>

        <View style={styles.donorInfo}>
          <View style={styles.donorRow}>
            <MaterialIcons name="person" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.donorText, { color: theme.colors.textSecondary }]}>
              From: {donor?.profile?.displayName || donor?.email}
            </Text>
          </View>
          {donor?.profile?.organizationName && (
            <View style={styles.donorRow}>
              <MaterialIcons name="business" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.donorText, { color: theme.colors.textSecondary }]}>
                {donor.profile.organizationName}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.claimDetails}>
          <View style={styles.detailRow}>
            <MaterialIcons name="category" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {donation?.category?.replace('_', ' ')}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="scale" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {item.confirmedQuantity || item.requestedQuantity || donation?.quantity} {donation?.unit}
            </Text>
          </View>
          {donation?.expiryDate && (
            <View style={styles.detailRow}>
              <MaterialIcons name="schedule" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
                Expires: {formatDate(donation.expiryDate)}
              </Text>
            </View>
          )}
        </View>

        {pickupAssignments.length > 0 && (
          <View style={styles.pickupInfo}>
            <View style={styles.pickupHeader}>
              <FontAwesome5 name="truck" size={14} color={theme.colors.primary} />
              <Text style={[styles.pickupTitle, { color: theme.colors.primary }]}>
                Pickup Information
              </Text>
            </View>
            {pickupAssignments.map((assignment: any, index: number) => (
              <View key={assignment.id} style={styles.pickupAssignment}>
                {assignment.volunteer && (
                  <Text style={[styles.volunteerText, { color: theme.colors.textSecondary }]}>
                    Volunteer: {assignment.volunteer.profile?.displayName || assignment.volunteer.email}
                  </Text>
                )}
                <Text style={[styles.pickupStatus, { color: getStatusColor(assignment.status) }]}>
                  Status: {assignment.status.replace('_', ' ')}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.claimActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('ClaimDetails' as never, { claimId: item.id } as never)}
          >
            <Text style={[styles.actionButtonText, { color: theme.colors.onPrimary }]}>
              View Details
            </Text>
          </TouchableOpacity>
          
          {item.status === 'PENDING' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.error }]}
              onPress={() => {
                Alert.alert(
                  'Cancel Claim',
                  'Are you sure you want to cancel this claim?',
                  [
                    { text: 'No', style: 'cancel' },
                    { text: 'Yes', style: 'destructive', onPress: () => {
                      // TODO: Implement cancel claim
                      Alert.alert('Success', 'Claim cancelled successfully');
                    }},
                  ]
                );
              }}
            >
              <Text style={[styles.actionButtonText, { color: theme.colors.onPrimary }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          )}

          {item.status === 'SCHEDULED' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.success }]}
              onPress={() => {
                // TODO: Implement pickup tracking
                Alert.alert('Pickup Tracking', 'Coming soon!');
              }}
            >
              <Text style={[styles.actionButtonText, { color: theme.colors.onPrimary }]}>
                Track Pickup
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Card>
    );
  };

  // Render filter button
  const renderFilterButton = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.filterButton,
        {
          backgroundColor: selectedFilter === item.key ? theme.colors.primary : theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
      onPress={() => handleFilterChange(item.key)}
    >
      <MaterialIcons
        name={item.icon}
        size={16}
        color={selectedFilter === item.key ? theme.colors.onPrimary : theme.colors.textSecondary}
      />
      <Text
        style={[
          styles.filterButtonText,
          {
            color: selectedFilter === item.key ? theme.colors.onPrimary : theme.colors.textSecondary,
          },
        ]}
      >
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  // Load initial data
  useEffect(() => {
    loadClaims();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header
        title="My Claims"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
        rightIcon="filter-list"
        onRightPress={() => {
          // TODO: Implement advanced filtering
          Alert.alert('Advanced Filters', 'Coming soon!');
        }}
      />

      {/* Filter buttons */}
      <View style={styles.filterContainer}>
        <FlatList
          data={filterOptions}
          renderItem={renderFilterButton}
          keyExtractor={(item) => item.key}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        />
      </View>

      {/* Stats summary */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
            {claimsPagination.total}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Total Claims
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.statNumber, { color: theme.colors.success }]}>
            {claims.filter(c => c.status === 'COMPLETED').length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Completed
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.statNumber, { color: theme.colors.warning }]}>
            {claims.filter(c => c.status === 'PENDING').length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Pending
          </Text>
        </View>
      </View>

      {/* Claims list */}
      <FlatList
        data={claims}
        renderItem={renderClaimItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        ListFooterComponent={
          loading && claimsPagination.page > 1 ? (
            <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loader} />
          ) : null
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="inbox" size={64} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
                No Claims Found
              </Text>
              <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
                {selectedFilter === 'all' 
                  ? 'You haven\'t claimed any donations yet.'
                  : `No ${selectedFilter.toLowerCase()} claims found.`
                }
              </Text>
              <TouchableOpacity
                style={[styles.browseButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => navigation.navigate('DonationsList' as never)}
              >
                <Text style={[styles.browseButtonText, { color: theme.colors.onPrimary }]}>
                  Browse Donations
                </Text>
              </TouchableOpacity>
            </View>
          ) : null
        }
      />

      {/* Error message */}
      {error && (
        <View style={[styles.errorContainer, { backgroundColor: theme.colors.error }]}>
          <Text style={[styles.errorText, { color: theme.colors.onPrimary }]}>
            {error}
          </Text>
        </View>
      )}
    </View>
  );
};

export default MyClaimsScreen; 