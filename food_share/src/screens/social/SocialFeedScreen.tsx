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
import { useSocial } from '../../hooks/useSocial';
import { useNavigation } from '@react-navigation/native';
import { SocialActivity, SocialRecommendation } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FlashList } from '@shopify/flash-list';

const SocialFeedScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {
    socialFeed,
    recommendations,
    loading,
    error,
    getSocialFeed,
    getSocialRecommendations,
    refreshSocialData,
  } = useSocial();

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'feed' | 'recommendations' | 'challenges'>('feed');

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshSocialData();
    setRefreshing(false);
  }, [refreshSocialData]);

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'donation':
        return 'gift';
      case 'claim':
        return 'package-variant';
      case 'achievement':
        return 'trophy';
      case 'badge':
        return 'medal';
      case 'streak':
        return 'fire';
      default:
        return 'star';
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'donation':
        return '#4CAF50';
      case 'claim':
        return '#2196F3';
      case 'achievement':
        return '#FF9800';
      case 'badge':
        return '#9C27B0';
      case 'streak':
        return '#F44336';
      default:
        return theme.colors.primary;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInHours < 168) {
      const days = Math.floor(diffInHours / 24);
      return `${days}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
    }
  };

  const renderActivityItem = ({ item }: { item: SocialActivity }) => (
    <TouchableOpacity
      style={[styles.activityCard, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('ActivityDetails' as never, { activityId: item.id } as never)}
    >
      <View style={styles.activityHeader}>
        <View style={styles.userInfo}>
          <View style={[styles.avatarContainer, { backgroundColor: theme.colors.primary + '20' }]}>
            {item.user.profile?.avatar ? (
              <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
                {item.user.profile.firstName.charAt(0)}
              </Text>
            ) : (
              <Icon name="account" size={20} color={theme.colors.primary} />
            )}
          </View>
          <View style={styles.userDetails}>
            <Text style={[styles.userName, { color: theme.colors.textPrimary }]}>
              {item.user.profile?.displayName || `${item.user.profile?.firstName} ${item.user.profile?.lastName}`}
            </Text>
            <Text style={[styles.activityTime, { color: theme.colors.textSecondary }]}>
              {formatDate(item.createdAt)}
            </Text>
          </View>
        </View>
        <View style={[styles.activityTypeBadge, { backgroundColor: getActivityColor(item.type) + '20' }]}>
          <Icon name={getActivityIcon(item.type)} size={16} color={getActivityColor(item.type)} />
        </View>
      </View>

      <View style={styles.activityContent}>
        <Text style={[styles.activityTitle, { color: theme.colors.textPrimary }]}>
          {item.title}
        </Text>
        <Text style={[styles.activityDescription, { color: theme.colors.textSecondary }]}>
          {item.description}
        </Text>
      </View>

      <View style={styles.activityFooter}>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="heart-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.actionText, { color: theme.colors.textSecondary }]}>
            Like
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="comment-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.actionText, { color: theme.colors.textSecondary }]}>
            Comment
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Icon name="share-variant-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.actionText, { color: theme.colors.textSecondary }]}>
            Share
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderRecommendationItem = ({ item }: { item: SocialRecommendation }) => (
    <TouchableOpacity
      style={[styles.recommendationCard, { backgroundColor: theme.colors.surface }]}
      onPress={() => navigation.navigate('UserProfile' as never, { userId: item.user.id } as never)}
    >
      <View style={styles.recommendationHeader}>
        <View style={[styles.avatarContainer, { backgroundColor: theme.colors.primary + '20' }]}>
          {item.user.profile?.avatar ? (
            <Text style={[styles.avatarText, { color: theme.colors.primary }]}>
              {item.user.profile.firstName.charAt(0)}
            </Text>
          ) : (
            <Icon name="account" size={20} color={theme.colors.primary} />
          )}
        </View>
        <View style={styles.recommendationInfo}>
          <Text style={[styles.recommendationName, { color: theme.colors.textPrimary }]}>
            {item.user.profile?.displayName || `${item.user.profile?.firstName} ${item.user.profile?.lastName}`}
          </Text>
          <Text style={[styles.recommendationReason, { color: theme.colors.textSecondary }]}>
            {item.reason}
          </Text>
          {item.mutualFollowers > 0 && (
            <Text style={[styles.mutualFollowers, { color: theme.colors.primary }]}>
              {item.mutualFollowers} mutual followers
            </Text>
          )}
        </View>
        <TouchableOpacity
          style={[styles.followButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('UserProfile' as never, { userId: item.user.id } as never)}
        >
          <Text style={[styles.followButtonText, { color: '#FFFFFF' }]}>
            Follow
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="account-group" size={64} color={theme.colors.textSecondary} />
      <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
        No Activities Yet
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
        Start following other users to see their activities in your feed
      </Text>
      <TouchableOpacity
        style={[styles.emptyButton, { backgroundColor: theme.colors.primary }]}
        onPress={() => navigation.navigate('DiscoverUsers' as never)}
      >
        <Text style={[styles.emptyButtonText, { color: '#FFFFFF' }]}>
          Discover Users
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
        {error}
      </Text>
      <TouchableOpacity
        style={[styles.errorButton, { backgroundColor: theme.colors.primary }]}
        onPress={refreshSocialData}
      >
        <Text style={[styles.errorButtonText, { color: '#FFFFFF' }]}>
          Try Again
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderTabHeader = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'feed' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('feed')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'feed' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Feed
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'recommendations' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('recommendations')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'recommendations' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Discover
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'challenges' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('challenges')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'challenges' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Challenges
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderContent = () => {
    if (error) {
      return renderErrorState();
    }

    if (activeTab === 'feed') {
      return (
        <FlashList
          data={socialFeed?.activities || []}
          renderItem={renderActivityItem}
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
      );
    }

    if (activeTab === 'recommendations') {
      return (
        <FlashList
          data={recommendations}
          renderItem={renderRecommendationItem}
          keyExtractor={(item) => item.user.id}
          estimatedItemSize={100}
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
      );
    }

    if (activeTab === 'challenges') {
      return (
        <View style={styles.challengesContainer}>
          <Text style={[styles.comingSoonText, { color: theme.colors.textSecondary }]}>
            Challenges coming soon!
          </Text>
        </View>
      );
    }

    return null;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Social Feed
          </Text>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate('SocialSettings' as never)}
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
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  activityCard: {
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  activityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
  },
  activityTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  activityContent: {
    marginBottom: 12,
  },
  activityTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  activityDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  activityFooter: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionText: {
    fontSize: 14,
    marginLeft: 4,
  },
  recommendationCard: {
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  recommendationInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  recommendationName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  recommendationReason: {
    fontSize: 14,
    marginBottom: 4,
  },
  mutualFollowers: {
    fontSize: 12,
  },
  followButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  followButtonText: {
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
  challengesContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  comingSoonText: {
    fontSize: 18,
    fontWeight: '600',
  },
});

export default SocialFeedScreen; 