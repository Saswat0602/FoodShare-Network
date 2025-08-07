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
import { useRatings } from '../../hooks/useRatings';
import { useNavigation } from '@react-navigation/native';
import { Rating, RatingType } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FlashList } from '@shopify/flash-list';

const RatingsListScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { ratings, loading, error, stats, refreshRatings } = useRatings();
  const [refreshing, setRefreshing] = useState(false);
  const [filterType, setFilterType] = useState<RatingType | 'all'>('all');
  const [showReceived, setShowReceived] = useState(true);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshRatings();
    setRefreshing(false);
  }, [refreshRatings]);

  const getRatingTypeColor = (type: RatingType) => {
    switch (type) {
      case 'DONATION_QUALITY':
        return '#4CAF50';
      case 'PICKUP_SERVICE':
        return '#2196F3';
      case 'OVERALL_EXPERIENCE':
        return '#FF9800';
      case 'VOLUNTEER_PERFORMANCE':
        return '#9C27B0';
      default:
        return theme.colors.textSecondary;
    }
  };

  const getRatingTypeIcon = (type: RatingType) => {
    switch (type) {
      case 'DONATION_QUALITY':
        return 'food-apple';
      case 'PICKUP_SERVICE':
        return 'truck-delivery';
      case 'OVERALL_EXPERIENCE':
        return 'star';
      case 'VOLUNTEER_PERFORMANCE':
        return 'account-check';
      default:
        return 'star';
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

  const renderStars = (score: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Icon
          key={i}
          name={i <= score ? 'star' : 'star-outline'}
          size={16}
          color={i <= score ? '#FFD700' : theme.colors.textSecondary}
        />
      );
    }
    return stars;
  };

  const renderRatingItem = ({ item }: { item: Rating }) => (
    <TouchableOpacity
      style={[styles.ratingCard, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('RatingDetails' as never, { ratingId: item.id } as never)}
    >
      <View style={styles.ratingHeader}>
        <View style={styles.ratingInfo}>
          <Text style={[styles.ratingTitle, { color: theme.colors.textPrimary }]}>
            {item.fromUser.profile?.displayName || `${item.fromUser.profile?.firstName} ${item.fromUser.profile?.lastName}`}
          </Text>
          <Text style={[styles.ratingSubtitle, { color: theme.colors.textSecondary }]}>
            {item.type.replace('_', ' ').toLowerCase()}
          </Text>
        </View>
        <View style={[styles.typeBadge, { backgroundColor: getRatingTypeColor(item.type) + '20' }]}>
          <Icon 
            name={getRatingTypeIcon(item.type)} 
            size={16} 
            color={getRatingTypeColor(item.type)} 
          />
          <Text style={[styles.typeText, { color: getRatingTypeColor(item.type) }]}>
            {item.type.replace('_', ' ')}
          </Text>
        </View>
      </View>

      <View style={styles.ratingContent}>
        <View style={styles.starsContainer}>
          {renderStars(item.score)}
          <Text style={[styles.scoreText, { color: theme.colors.textPrimary }]}>
            {item.score}/5
          </Text>
        </View>

        {item.review && (
          <Text style={[styles.reviewText, { color: theme.colors.textSecondary }]} numberOfLines={3}>
            "{item.review}"
          </Text>
        )}

        {item.donation && (
          <View style={styles.donationInfo}>
            <Icon name="package-variant" size={14} color={theme.colors.textSecondary} />
            <Text style={[styles.donationText, { color: theme.colors.textSecondary }]}>
              {item.donation.title}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.ratingFooter}>
        <Text style={[styles.dateText, { color: theme.colors.textSecondary }]}>
          {formatDate(item.createdAt)}
        </Text>
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('RatingDetails' as never, { ratingId: item.id } as never)}
          >
            <Icon name="eye" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
          {!item.isFlagged && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => navigation.navigate('FlagRating' as never, { ratingId: item.id } as never)}
            >
              <Icon name="flag" size={16} color={theme.colors.error} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="star-outline" size={64} color={theme.colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
        No Ratings Yet
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
        {showReceived ? 'You haven\'t received any ratings yet' : 'You haven\'t given any ratings yet'}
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
        onPress={refreshRatings}
      >
        <Text style={[styles.errorButtonText, { color: '#FFFFFF' }]}>
          Try Again
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderFilterTabs = () => (
    <View style={styles.filterContainer}>
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            showReceived && { backgroundColor: theme.colors.primary }
          ]}
          onPress={() => setShowReceived(true)}
        >
          <Text style={[
            styles.tabText,
            { color: showReceived ? '#FFFFFF' : theme.colors.textSecondary }
          ]}>
            Received
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            !showReceived && { backgroundColor: theme.colors.primary }
          ]}
          onPress={() => setShowReceived(false)}
        >
          <Text style={[
            styles.tabText,
            { color: !showReceived ? '#FFFFFF' : theme.colors.textSecondary }
          ]}>
            Given
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Ratings & Reviews
          </Text>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate('CreateRating' as never)}
          >
            <Icon name="plus" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Stats */}
        {stats && (
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: theme.colors.primary }]}>
                {stats.totalRatings}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Total Ratings
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: '#FFD700' }]}>
                {stats.averageRating.toFixed(1)}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Average
              </Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <Text style={[styles.statNumber, { color: '#4CAF50' }]}>
                {stats.byType.OVERALL_EXPERIENCE?.count || 0}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Reviews
              </Text>
            </View>
          </View>
        )}

        {/* Filter Tabs */}
        {renderFilterTabs()}
      </View>

      {/* Ratings List */}
      {error ? (
        renderErrorState()
      ) : (
        <FlashList
          data={ratings}
          renderItem={renderRatingItem}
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
    marginBottom: 20,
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
  filterContainer: {
    marginBottom: 10,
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
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  ratingCard: {
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  ratingInfo: {
    flex: 1,
    marginRight: 12,
  },
  ratingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  ratingSubtitle: {
    fontSize: 14,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '600',
    marginLeft: 4,
  },
  ratingContent: {
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  scoreText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  reviewText: {
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  donationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  donationText: {
    fontSize: 12,
    marginLeft: 4,
  },
  ratingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 12,
  },
  actions: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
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

export default RatingsListScreen; 