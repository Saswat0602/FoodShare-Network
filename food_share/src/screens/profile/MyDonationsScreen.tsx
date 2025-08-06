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
import { DonationFilters } from '../../services/userService';
import styles from './MyDonationsScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';

const MyDonationsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {
    donations,
    donationsPagination,
    loading,
    error,
    fetchDonations,
    loadMoreDonations,
    refreshData,
  } = useProfile();

  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  // Filter options
  const filterOptions = [
    { key: 'all', label: 'All', icon: 'list' },
    { key: 'ACTIVE', label: 'Active', icon: 'check-circle' },
    { key: 'CLAIMED', label: 'Claimed', icon: 'handshake' },
    { key: 'COMPLETED', label: 'Completed', icon: 'done' },
    { key: 'EXPIRED', label: 'Expired', icon: 'schedule' },
    { key: 'CANCELLED', label: 'Cancelled', icon: 'cancel' },
  ];

  // Load donations with filter
  const loadDonations = async (filter: string = 'all') => {
    const filters: DonationFilters = {};
    if (filter !== 'all') {
      filters.status = filter;
    }
    await fetchDonations(filters);
  };

  // Handle filter change
  const handleFilterChange = async (filter: string) => {
    setSelectedFilter(filter);
    await loadDonations(filter);
  };

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  // Handle load more
  const handleLoadMore = async () => {
    if (!loading && donationsPagination.page < donationsPagination.totalPages) {
      const filters: DonationFilters = {};
      if (selectedFilter !== 'all') {
        filters.status = selectedFilter;
      }
      await loadMoreDonations(filters);
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    const statusColors: { [key: string]: string } = {
      ACTIVE: theme.colors.success,
      CLAIMED: theme.colors.warning,
      COMPLETED: theme.colors.success,
      EXPIRED: theme.colors.error,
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

  // Render donation item
  const renderDonationItem = ({ item }: { item: any }) => {
    const claimsCount = item.claims?.length || 0;
    const completedClaims = item.claims?.filter((c: any) => c.status === 'COMPLETED').length || 0;

    return (
      <Card style={styles.donationCard}>
        <View style={styles.donationHeader}>
          <View style={styles.donationTitleContainer}>
            <Text style={[styles.donationTitle, { color: theme.colors.textPrimary }]}>
              {item.title}
            </Text>
            <StatusBadge
              status={item.status}
            />
          </View>
          <Text style={[styles.donationDate, { color: theme.colors.textSecondary }]}>
            {formatDate(item.createdAt)}
          </Text>
        </View>

        <Text style={[styles.donationDescription, { color: theme.colors.textSecondary }]}>
          {item.description}
        </Text>

        <View style={styles.donationDetails}>
          <View style={styles.detailRow}>
            <MaterialIcons name="category" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {item.category.replace('_', ' ')}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialIcons name="scale" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {item.quantity} {item.unit}
            </Text>
          </View>
          {item.expiryDate && (
            <View style={styles.detailRow}>
              <MaterialIcons name="schedule" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
                Expires: {formatDate(item.expiryDate)}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.claimsInfo}>
          <View style={styles.claimsRow}>
            <FontAwesome5 name="handshake" size={14} color={theme.colors.primary} />
            <Text style={[styles.claimsText, { color: theme.colors.primary }]}>
              {claimsCount} claim{claimsCount !== 1 ? 's' : ''}
            </Text>
            {completedClaims > 0 && (
              <Text style={[styles.completedText, { color: theme.colors.success }]}>
                • {completedClaims} completed
              </Text>
            )}
          </View>
        </View>

        <View style={styles.donationActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('DonationDetails' as never, { donationId: item.id } as never)}
          >
            <Text style={[styles.actionButtonText, { color: theme.colors.onPrimary }]}>
              View Details
            </Text>
          </TouchableOpacity>
          
          {item.status === 'ACTIVE' && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: theme.colors.error }]}
              onPress={() => {
                Alert.alert(
                  'Cancel Donation',
                  'Are you sure you want to cancel this donation?',
                  [
                    { text: 'No', style: 'cancel' },
                    { text: 'Yes', style: 'destructive', onPress: () => {
                      // TODO: Implement cancel donation
                      Alert.alert('Success', 'Donation cancelled successfully');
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
    loadDonations();
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header
        title="My Donations"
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
            {donationsPagination.total}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Total Donations
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.statNumber, { color: theme.colors.success }]}>
            {donations.filter(d => d.status === 'COMPLETED').length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Completed
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.statNumber, { color: theme.colors.warning }]}>
            {donations.filter(d => d.status === 'ACTIVE').length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Active
          </Text>
        </View>
      </View>

      {/* Donations list */}
      <FlatList
        data={donations}
        renderItem={renderDonationItem}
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
          loading && donationsPagination.page > 1 ? (
            <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loader} />
          ) : null
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="inbox" size={64} color={theme.colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
                No Donations Found
              </Text>
              <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
                {selectedFilter === 'all' 
                  ? 'You haven\'t made any donations yet.'
                  : `No ${selectedFilter.toLowerCase()} donations found.`
                }
              </Text>
              <TouchableOpacity
                style={[styles.createButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => navigation.navigate('CreateDonation' as never)}
              >
                <Text style={[styles.createButtonText, { color: theme.colors.onPrimary }]}>
                  Create Donation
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

export default MyDonationsScreen; 