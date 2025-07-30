import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import DonationItem from '../../components/donations/DonationItem';
import Header from '../../components/common/Header';
import { Donation } from '../../types';
import styles from './DonationDetailsScreenStyles';

const DonationDetailsScreen: React.FC<any> = ({ route, navigation }) => {
  const { theme } = useTheme();
  const { getDonationById } = useDonations();
  const donationId = route.params?.donationId;
  const donation: Donation | undefined = getDonationById(donationId);

  if (!donation) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center', flex: 1 }]}>  
        <Header 
          title="Donation Details"
          showBackButton
          onBackPress={() => navigation.goBack()}
        />
        <Text style={{ color: theme.colors.error }}>Donation not found.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>  
      <Header 
        title="Donation Details"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <DonationItem
          donation={{
            id: donation.id,
            title: donation.title,
            description: donation.description,
            status: donation.status,
            quantity: donation.quantity,
            unit: donation.unit,
            expiryDate: donation.expiryDate,
            photos: donation.photos,
            category: donation.category,
            donor: donation.donor.fullName,
            location: `${donation.pickupAddress.street}, ${donation.pickupAddress.city}`,
          }}
          variant="detailed"
          showActions={true}
        />
      </ScrollView>
    </View>
  );
};

export default DonationDetailsScreen; 