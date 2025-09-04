import React from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import DonationItem from '../../components/donations/DonationItem';
import Header from '../../components/common/Header';
import ActionButton from '../../components/common/ActionButton';
import { Donation } from '../../types/donations';

const DonationDetailsScreen: React.FC<any> = ({ route, navigation }) => {
  const { theme } = useTheme();
  const donation = route.params?.donation;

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
            navigation.navigate('CreateClaim', { donationId: donation?.id });
          }
        }
      ]
    );
  };

  // Handle case where donation data is not provided
  if (!donation) {
    return (
      <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>  
        <Header 
          title="Donation Details"
          showBackButton
          onBackPress={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ color: theme.colors.error, textAlign: 'center', marginBottom: 16, fontSize: 16 }}>
            Donation data not found
          </Text>
          <ActionButton
            title="Go Back"
            onPress={() => navigation.goBack()}
            variant="secondary"
            size="medium"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>  
      <Header 
        title="Donation Details"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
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
    </View>
  );
};

export default DonationDetailsScreen; 