import React from 'react';
import ListItem from '../common/ListItem';
import { Donation } from '../../types';

interface DonationListItemProps {
  donation: Donation;
  onPress?: () => void;
}

const DonationListItem: React.FC<DonationListItemProps> = ({ donation, onPress }) => {
  return (
    <ListItem
      title={donation.title}
      subtitle={donation.description}
      leftIcon="food"
      rightIcon={donation.status === 'available' ? 'check-circle' : 'clock'}
      onPress={onPress}
    />
  );
};

export default DonationListItem; 