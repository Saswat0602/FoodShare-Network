import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import Card from '../../components/common/Card';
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
      <Card>
        <Text style={[styles.title, { color: theme.colors.primary }]}>{donation.title}</Text>
        <FlatImageList images={donation.photos || []} />
        <Text style={styles.label}>Description:</Text>
        <Text style={styles.value}>{donation.description}</Text>
        <Text style={styles.label}>Quantity:</Text>
        <Text style={styles.value}>{donation.quantity} {donation.unit}</Text>
        <Text style={styles.label}>Expiry:</Text>
        <Text style={styles.value}>{donation.expiryDate}</Text>
        <Text style={styles.label}>Status:</Text>
        <Text style={styles.value}>{donation.status}</Text>
      </Card>
    </View>
  );
};

const FlatImageList = ({ images }: { images: string[] }) => (
  <View style={{ flexDirection: 'row', marginVertical: 8 }}>
    {images.map((uri, idx) => (
      <Image key={idx} source={{ uri }} style={{ width: 80, height: 60, borderRadius: 8, marginRight: 8 }} />
    ))}
  </View>
);

export default DonationDetailsScreen; 