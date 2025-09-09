import React, { useCallback, memo, useState } from 'react';
import { View, Text, ScrollView, Alert, TextInput, Modal } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useDonations } from '../../hooks/useDonations';
import { useClaims } from '../../hooks/useClaims';
import DonationItem from '../../components/donations/DonationItem';
import Header from '../../components/common/Header';
import ActionButton from '../../components/common/ActionButton';
import { Donation } from '../../types/donations';

const DonationDetailsScreen: React.FC<any> = memo(({ route, navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { deleteDonation } = useDonations();
  const { createClaim } = useClaims();
  const donation = route.params?.donation;

  // State for claim modal
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [claimNotes, setClaimNotes] = useState('');
  const [requestedQuantity, setRequestedQuantity] = useState(1);

  // Check if the donation belongs to the current user
  const isMyDonation = user && donation && donation.donorId === user.id;

  const handleClaimDonation = useCallback(async () => {
    if (!donation?.id) return;

    Alert.alert(
      'Claim Donation',
      'Are you sure you want to claim this donation?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Claim', 
          onPress: async () => {
            try {
              const claim = await createClaim({
                donationId: donation.id,
                notes: `Claim for ${donation.title}`,
              });

              if (claim) {
                Alert.alert(
                  'Success',
                  'Your claim has been submitted successfully! The donor will be notified and can accept or reject your claim.',
                  [
                    { 
                      text: 'OK', 
                      onPress: () => navigation.goBack() 
                    }
                  ]
                );
              }
            } catch (error: any) {
              const errorMessage = error?.response?.data?.message || error?.message || 'Failed to submit claim. Please try again.';
              
              if (errorMessage.includes('change your role') || errorMessage.includes('role to claim')) {
                Alert.alert(
                  'Role Change Required',
                  'You need to change your role to claim donations. Please go to your profile and update your role to "Recipient" or "Both" to claim donations.',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { 
                      text: 'Go to Profile', 
                      onPress: () => navigation.navigate('Profile')
                    }
                  ]
                );
              } else {
                Alert.alert(
                  'Error',
                  errorMessage,
                  [{ text: 'OK' }]
                );
              }
            }
          }
        }
      ]
    );
  }, [navigation, donation?.id, donation?.title, createClaim]);

  const handleEditDonation = useCallback(() => {
    if (donation?.id) {
      navigation.navigate('EditDonation', { donationId: donation.id });
    }
  }, [navigation, donation?.id]);

  const handleDeleteDonation = useCallback(() => {
    Alert.alert(
      'Delete Donation',
      'Are you sure you want to delete this donation? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              if (donation?.id) {
                await deleteDonation(donation.id);
                Alert.alert('Success', 'Donation deleted successfully', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              }
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete donation');
            }
          }
        }
      ]
    );
  }, [navigation, donation?.id, deleteDonation]);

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
            donor: donation.donor, // Pass full donor object
            donorId: donation.donorId, // Pass donorId for ownership check
            location: donation.pickupAddress ? 
              `${donation.pickupAddress.street}, ${donation.pickupAddress.city}` : 
              'Location not specified',
          }}
          variant="detailed"
          showActions={true}
          isOwner={isMyDonation}
        />
        
        {/* Action Buttons */}
        <View style={{ marginTop: 20, gap: 12 }}>
          {isMyDonation ? (
            // User's own donation - show edit and delete options
            <>
              <ActionButton
                title="Edit Donation"
                onPress={handleEditDonation}
                icon="pencil"
                variant="primary"
                size="large"
              />
              <ActionButton
                title="Delete Donation"
                onPress={handleDeleteDonation}
                icon="delete"
                variant="outline"
                size="large"
                containerStyle={{ borderColor: theme.colors.error }}
                textStyle={{ color: theme.colors.error }}
              />
            </>
          ) : donation.status === 'available' ? (
            // Other user's available donation - show claim option
            <ActionButton
              title="Claim This Donation"
              onPress={handleClaimDonation}
              icon="hand-heart"
              variant="primary"
              size="large"
            />
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
});

DonationDetailsScreen.displayName = 'DonationDetailsScreen';

export default DonationDetailsScreen; 