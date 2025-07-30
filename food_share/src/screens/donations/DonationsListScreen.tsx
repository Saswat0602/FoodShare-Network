import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import DonationItem from '../../components/donations/DonationItem';
import Card from '../../components/common/Card';
import Header from '../../components/common/Header';
import { FlashList } from '@shopify/flash-list';
import styles from './DonationsListScreenStyles';

const DonationsListScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const { donations } = useDonations();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>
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
        ListEmptyComponent={<Card><Text style={styles.empty}>No donations available.</Text></Card>}
        contentContainerStyle={{ paddingBottom: 16, paddingHorizontal: 16 }}
        estimatedItemSize={80}
      />
    </View>
  );
};

export default DonationsListScreen; 