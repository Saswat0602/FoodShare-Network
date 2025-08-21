import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import DonationItem from '../../components/donations/DonationItem';
import Header from '../../components/common/Header';
import ActionButton from '../../components/common/ActionButton';
import { Donation } from '../../types/donations';

const DonationDetailsScreen: React.FC<any> = ({ route, navigation }) => {
  const { theme } = useTheme();
  const { getDonationById } = useDonations();
  const donationId = route.params?.donationId;
  const [donation, setDonation] = useState<Donation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDonation = async () => {
      if (!donationId) {
        setError('No donation ID provided');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const fetchedDonation = await getDonationById(donationId);
        if (fetchedDonation) {
          setDonation(fetchedDonation);
        } else {
          setError('Donation not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load donation');
      } finally {
        setLoading(false);
      }
    };

    fetchDonation();
  }, [donationId, getDonationById]);

  const handleClaimDonation = () => {
    Alert.alert(
      'Claim Donation',
      'Are you sure you want to claim this donation?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Claim', 
          onPress: () => {
            // Navigate to claim creation screen
            navigation.navigate('CreateClaim', { donationId });
          }
        }
      ]
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={{ color: theme.colors.textSecondary, marginTop: 16 }}>
            Loading donation...
          </Text>
        </View>
      );
    }

    if (error || !donation) {
      return (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: theme.colors.error, textAlign: 'center', marginBottom: 16 }}>
            {error || 'Donation not found'}
          </Text>
          <ActionButton
            title="Try Again"
            onPress={() => {
              setError(null);
              setLoading(true);
              // Refetch the donation
              getDonationById(donationId).then(fetchedDonation => {
                setDonation(fetchedDonation);
                setLoading(false);
              }).catch(err => {
                setError(err.message || 'Failed to load donation');
                setLoading(false);
              });
            }}
            variant="secondary"
            size="medium"
          />
        </View>
      );
    }

    return (
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        <DonationItem
          donation={{
            id: donation.id,
            title: donation.title,
            description: donation.description,
            status: donation.status,
            quantity: donation.quantity,
            unit: donation.unit,
            expiryDate: donation.expiryDate,
            photos: donation.photos || [],
            category: donation.category,
            donor: donation.donor?.fullName || 'Unknown',
            location: donation.pickupAddress ? 
              `${donation.pickupAddress.street}, ${donation.pickupAddress.city}` : 
              'Location not specified',
          }}
          variant="detailed"
          showActions={true}
        />
        
        {donation.status === 'available' && (
          <View style={{ marginTop: 20 }}>
            <ActionButton
              title="Claim This Donation"
              onPress={handleClaimDonation}
              icon="hand-heart"
              variant="primary"
              size="large"
            />
          </View>
        )}
      </ScrollView>
    );
  };

  return (
    <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>  
      <Header 
        title="Donation Details"
        showBackButton
        onBackPress={() => {
          // Navigate back to Dashboard instead of Donations tab
          navigation.navigate('Home' as never, { screen: 'Dashboard' } as never);
        }}
      />
      {renderContent()}
    </View>
  );
};

export default DonationDetailsScreen; 