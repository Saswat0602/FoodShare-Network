import React, { useState, useCallback } from 'react';
import { View, Text, RefreshControl, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import DonationItem from '../../components/donations/DonationItem';
import Card from '../../components/common/Card';
import Header from '../../components/common/Header';
import { FlashList } from '@shopify/flash-list';
import { DonationFilters, Donation } from '../../types/donations';
import { DonationsStackNavigationProp } from '../../types/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface DonationsListScreenProps {
  navigation: DonationsStackNavigationProp;
}

const DonationsListScreen: React.FC<DonationsListScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const user = useSelector((state: RootState) => state.auth.user);
  const { 
    donations, 
    myDonations,
    loading, 
    error, 
    getDonations,
    getMyDonations
  } = useDonations();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([getDonations(), getMyDonations()]);
    setRefreshing(false);
  }, [getDonations, getMyDonations]);

  const handleLoadMore = () => {
    // RTK Query handles pagination automatically
  };

  const canEditDonation = (donation: Donation): boolean => {
    if (!user?.id) return false;
    if (donation.donor && typeof donation.donor === 'object' && donation.donor.id) {
      return donation.donor.id === user.id && donation.status !== 'claimed';
    }
    return false;
  };

  const handleEditDonation = (donation: Donation) => {
    navigation.navigate('EditDonation', { donationId: donation.id });
  };

  const renderDonationItem = ({ item }: { item: Donation }) => {
    const isMyDonation = canEditDonation(item);
    
    return (
      <View style={{ position: 'relative' }}>
        <DonationItem
          donation={item}
          variant="card"
          onPress={() => navigation.navigate('DonationDetails', { donationId: item.id })}
          showActions={true}
        />
        {isMyDonation && (
          <TouchableOpacity
            style={{
              position: 'absolute',
              top: 12,
              right: 12,
              backgroundColor: theme.colors.primary + '20',
              borderRadius: 20,
              padding: 8,
              zIndex: 1,
            }}
            onPress={() => handleEditDonation(item)}
          >
            <MaterialCommunityIcons 
              name="pencil" 
              size={20} 
              color={theme.colors.primary} 
            />
          </TouchableOpacity>
        )}
      </View>
    );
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
            <TouchableOpacity onPress={handleRefresh}>
              <Text 
                style={{ color: theme.colors.primary, textDecorationLine: 'underline' }}
              >
                Try Again
              </Text>
            </TouchableOpacity>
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
        onRightPress={() => navigation.navigate('CreateDonation', {})}
      />
      <FlashList
        data={donations}
        keyExtractor={(item: Donation) => item.id}
        renderItem={renderDonationItem}
        ListEmptyComponent={renderEmptyComponent}
        ListFooterComponent={
          loading ? (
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