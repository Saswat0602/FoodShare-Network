import React, { memo, useCallback } from 'react';
import { View, Text, RefreshControl, ActivityIndicator } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';
import { Donation } from '../../types/donations';
import DonationItem from './DonationItem';
import Card from '../common/Card';
import DonationsScreenStyles from '../../screens/donations/DonationsScreenStyles';

interface DonationListProps {
  donations: Donation[];
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  onLoadMore?: () => void;
  onDonationPress: (donation: Donation) => void;
  emptyStateConfig?: {
    icon: string;
    title: string;
    subtitle: string;
  };
  showHeader?: boolean;
  headerText?: string;
  hasNextPage?: boolean;
  isLoadingMore?: boolean;
  currentUserId?: string; // Add current user ID for ownership check
}

const DonationList: React.FC<DonationListProps> = memo(({
  donations,
  loading = false,
  refreshing = false,
  onRefresh,
  onLoadMore,
  onDonationPress,
  emptyStateConfig,
  showHeader = false,
  headerText,
  hasNextPage = false,
  isLoadingMore = false,
  currentUserId,
}) => {
  const { theme } = useTheme();

  const renderDonationItem = useCallback(({ item }: { item: Donation }) => {
    const isOwner = currentUserId && (item.donorId === currentUserId || item.donor?.id === currentUserId);
    
    return (
      <View style={DonationsScreenStyles.donationItem}>
        <DonationItem
          donation={item}
          variant="card"
          onPress={() => onDonationPress(item)}
          showActions={false}
          isOwner={isOwner}
        />
      </View>
    );
  }, [onDonationPress, currentUserId]);

  const renderEmptyComponent = useCallback(() => {
    if (!emptyStateConfig) return null;
    
    return (
      <Card elevation={2} style={DonationsScreenStyles.emptyContainer}>
        <MaterialCommunityIcons 
          name={emptyStateConfig.icon} 
          size={64} 
          color={theme.colors.textHint} 
          style={DonationsScreenStyles.emptyIcon}
        />
        {loading ? (
          <View style={DonationsScreenStyles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[DonationsScreenStyles.loadingText, { color: theme.colors.textSecondary }]}>
              Loading donations...
            </Text>
          </View>
        ) : (
          <View style={{ alignItems: 'center' }}>
            <Text style={[DonationsScreenStyles.emptyTitle, { color: theme.colors.textSecondary }]}>
              {emptyStateConfig.title}
            </Text>
            <Text style={[DonationsScreenStyles.emptySubtitle, { color: theme.colors.textHint }]}>
              {emptyStateConfig.subtitle}
            </Text>
          </View>
        )}
      </Card>
    );
  }, [emptyStateConfig, loading, theme]);

  const renderHeader = useCallback(() => {
    if (!showHeader || donations.length === 0) return null;
    
    return (
      <View style={DonationsScreenStyles.listHeader}>
        <Text style={[DonationsScreenStyles.listHeaderText, { color: theme.colors.textSecondary }]}>
          {headerText || `${donations.length} donation${donations.length !== 1 ? 's' : ''}`}
        </Text>
      </View>
    );
  }, [showHeader, donations.length, headerText, theme]);

  const renderFooter = useCallback(() => {
    if (!isLoadingMore) return null;
    
    return (
      <View style={DonationsScreenStyles.loadingFooter}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text style={[DonationsScreenStyles.loadingFooterText, { color: theme.colors.textSecondary }]}>
          Loading more...
        </Text>
      </View>
    );
  }, [isLoadingMore, theme]);

  return (
    <FlashList
      data={donations}
      keyExtractor={(item) => item.id}
      renderItem={renderDonationItem}
      ListEmptyComponent={renderEmptyComponent}
      ListHeaderComponent={renderHeader}
      ListFooterComponent={renderFooter}
      onEndReached={onLoadMore}
      onEndReachedThreshold={0.5}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        ) : undefined
      }
      contentContainerStyle={DonationsScreenStyles.listContent}
      estimatedItemSize={280}
      showsVerticalScrollIndicator={false}
    />
  );
});

DonationList.displayName = 'DonationList';

export default DonationList;
