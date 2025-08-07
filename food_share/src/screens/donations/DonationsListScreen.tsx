import React, { useState } from 'react';
import { View, Text, RefreshControl, ActivityIndicator } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import DonationItem from '../../components/donations/DonationItem';
import Card from '../../components/common/Card';
import Header from '../../components/common/Header';
import { FlashList } from '@shopify/flash-list';
import { DonationFilters } from '../../types/donations';

const DonationsListScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const { 
    donations, 
    loading, 
    error, 
    pagination,
    fetchDonations,
    clearError 
  } = useDonations();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchDonations();
    setRefreshing(false);
  };

  const handleLoadMore = () => {
    if (pagination.page < pagination.totalPages && !loading) {
      fetchDonations({ page: pagination.page + 1 });
    }
  };

  const renderEmptyComponent = () => (
    <Card>
      <View style={{ padding: 20, alignItems: 'center' }}>
        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} />
        ) : error ? (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: theme.colors.error, marginBottom: 10 }}>
              {error}
            </Text>
            <Text 
              style={{ color: theme.colors.primary, textDecorationLine: 'underline' }}
              onPress={() => {
                clearError();
                fetchDonations();
              }}
            >
              Try Again
            </Text>
          </View>
        ) : (
          <Text style={{ color: theme.colors.textSecondary, fontStyle: 'italic', textAlign: 'center' }}>
            No donations available.
          </Text>
        )}
      </View>
    </Card>
  );

  return (
    <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <Header 
        title="Donations"
        rightIcon="plus"
        onRightPress={() => navigation.navigate('CreateDonation')}
      />
      <FlashList
        data={donations}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <DonationItem
            donation={item}
            variant="card"
            onPress={() => navigation.navigate('DonationDetails', { donationId: item.id })}
            showActions={true}
          />
        )}
        ListEmptyComponent={renderEmptyComponent}
        ListFooterComponent={
          loading && pagination.page > 1 ? (
            <View style={{ padding: 20, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.1}
        contentContainerStyle={{ paddingBottom: 16, paddingHorizontal: 16 }}
        estimatedItemSize={80}
      />
    </View>
  );
};

export default DonationsListScreen; 