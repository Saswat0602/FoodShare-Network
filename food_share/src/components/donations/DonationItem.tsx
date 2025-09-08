import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import ListItem from '../common/ListItem';
import IconContainer from '../common/IconContainer';
import ActionButton from '../common/ActionButton';
import { createDonationItemStyles } from './DonationItemStyles';

interface DonationItemProps {
  donation: {
    id: string;
    title: string;
    description: string;
    status: string;
    quantity: number | string;
    unit: string;
    expiryDate?: string;
    photos?: string[];
    category?: string;
    donor?: string | { 
      id?: string; 
      fullName?: string; 
      organizationName?: string;
      profile?: {
        firstName?: string;
        lastName?: string;
        displayName?: string;
        organizationName?: string;
        avatar?: string;
      };
    };
    location?: string;
    donorId?: string; // Add donorId to check ownership
  };
  variant?: 'compact' | 'detailed' | 'card';
  onPress?: () => void;
  showActions?: boolean;
  isOwner?: boolean; // Add isOwner prop
}

const DonationItem: React.FC<DonationItemProps> = ({
  donation,
  variant = 'detailed',
  onPress,
  showActions = false,
  isOwner = false,
}) => {
  const { theme } = useTheme();
  const styles = createDonationItemStyles(theme);

  // Helper functions
  const getStatusColor = (status: string): string => {
    const statusColors = {
      available: '#4CAF50',
      reserved: '#FF9800', 
      claimed: '#2196F3',
      expired: '#F44336',
      cancelled: '#9E9E9E',
      pending: '#9C27B0',
      urgent: '#F44336',
    };
    return statusColors[status as keyof typeof statusColors] || '#9E9E9E';
  };

  const isInactiveStatus = donation.status === 'expired' || donation.status === 'cancelled';
  const statusColor = getStatusColor(donation.status);
  const tagColor = isInactiveStatus ? '#6b7280' : theme.colors.primary;

  const getExpiryStatus = (date: string) => {
    if (!date) return { color: '#9E9E9E', text: 'No expiry', icon: 'clock-outline' };
    
    const expiryDate = new Date(date);
    const now = new Date();
    const diffDays = Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return { color: '#F44336', text: 'Expired', icon: 'alert-circle' };
    if (diffDays === 0) return { color: '#FF5722', text: 'Expires today', icon: 'clock-outline' };
    if (diffDays === 1) return { color: '#FF9800', text: 'Expires tomorrow', icon: 'clock-outline' };
    if (diffDays <= 3) return { color: '#FFC107', text: `Expires in ${diffDays} days`, icon: 'clock-outline' };
    return { color: '#4CAF50', text: `Expires in ${diffDays} days`, icon: 'clock-outline' };
  };

  const getDonorName = (donor: any): string => {
    // If this is the owner's donation, show "Donated by you"
    if (isOwner) {
      return 'Donated by you';
    }
    
    if (!donor) return 'Anonymous Donor';
    if (typeof donor === 'string') return donor;
    
    if (donor.profile) {
      const { firstName, lastName, displayName, organizationName } = donor.profile;
      if (displayName) return displayName;
      if (organizationName) return organizationName;
      if (firstName && lastName) return `${firstName} ${lastName}`;
      if (firstName) return firstName;
    }
    
    if (donor.fullName) return donor.fullName;
    if (donor.organizationName) return donor.organizationName;
    if (donor.firstName && donor.lastName) return `${donor.firstName} ${donor.lastName}`;
    if (donor.firstName) return donor.firstName;
    
    return 'Anonymous Donor';
  };

  const formatExpiryDate = (date: string) => {
    if (!date) return 'No expiry date';
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (variant === 'compact') {
    return (
      <ListItem
        title={donation.title}
        subtitle={`${donation.quantity} ${donation.unit}`}
        leftIcon="food"
        onPress={onPress}
        style={styles.compactContainer}
      />
    );
  }

  if (variant === 'card') {
    const expiryStatus = getExpiryStatus(donation.expiryDate || '');
    const donorName = getDonorName(donation.donor);
    
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <Card elevation={3} style={styles.cardContainer}>
          {donation.photos && donation.photos.length > 0 && (
            <Image 
              source={{ uri: donation.photos[0] }} 
              style={styles.cardImage as any}
              resizeMode="cover"
            />
          )}
          
          <View style={styles.cardContent}>
            {/* Header with Title and Status */}
            <View style={styles.headerRow}>
              <View style={styles.titleContainer}>
                <Text style={styles.cardTitle}>
                  {donation.title}
                </Text>
                {donation.category && (
                  <View style={styles.categoryTag}>
                    <MaterialCommunityIcons name="tag" size={10} color={theme.colors.primary} />
                    <Text style={styles.categoryText}>
                      {donation.category.replace('_', ' ')}
                    </Text>
                  </View>
                )}
              </View>
              <StatusBadge status={donation.status} size="small" />
            </View>

            {/* Key Info Row */}
            <View style={styles.keyInfoRow}>
              <View style={styles.quantityContainer}>
                <MaterialCommunityIcons name="scale" size={14} color={theme.colors.primary} />
                <Text style={styles.quantityText}>
                  {donation.quantity} {donation.unit}
                </Text>
              </View>
              
              {donation.expiryDate && (
                <View style={[styles.expiryContainer, { 
                  backgroundColor: expiryStatus.color + '15',
                  borderColor: expiryStatus.color + '30'
                }]}>
                  <MaterialCommunityIcons 
                    name={expiryStatus.icon} 
                    size={14} 
                    color={expiryStatus.color} 
                  />
                  <Text style={[styles.expiryText, { color: expiryStatus.color }]}>
                    {expiryStatus.text}
                  </Text>
                </View>
              )}
            </View>

            {/* Donor Info and Action */}
            <View style={styles.donorRow}>
              <View style={styles.donorInfo}>
                <View style={styles.donorAvatar}>
                  <Text style={styles.donorAvatarText}>
                    {donorName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.donorDetails}>
                  <Text style={styles.donorName}>
                    {donorName}
                  </Text>
                  <Text style={styles.donorDate}>
                    {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </Text>
                </View>
              </View>
              
              {donation.status === 'available' && (
                <View style={styles.claimButton}>
                  <Text style={styles.claimButtonText}>
                    Claim
                  </Text>
                </View>
              )}
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  }

  return (
    <Card elevation={1} style={styles.detailedContainer}>
      <View style={styles.detailedHeader}>
        <View style={[
          styles.statusIndicator,
          isInactiveStatus ? styles.statusIndicatorInactive : styles.statusIndicatorActive
        ]} />
        <IconContainer 
          name="food" 
          size={24} 
          color={isInactiveStatus ? '#6b7280' : theme.colors.primary} 
          backgroundColor={(isInactiveStatus ? '#6b7280' : theme.colors.primary) + '15'}
          containerStyle={styles.iconContainer}
        />
        <View style={styles.contentContainer}>
          <Text style={styles.detailedTitle}>
            {donation.title}
          </Text>
          <Text style={styles.detailedDescription}>
            {donation.description}
          </Text>
        </View>
        <StatusBadge status={donation.status} size="medium" />
      </View>

      {donation.photos && donation.photos.length > 0 && (
        <View style={styles.photosSection}>
          <Text style={styles.photosTitle}>
            Photos
          </Text>
          <View style={styles.photosContainer}>
            {donation.photos.slice(0, 3).map((photo, index) => (
              <Image 
                key={index}
                source={{ uri: photo }} 
                style={styles.photo as any}
                resizeMode="cover"
              />
            ))}
            {donation.photos.length > 3 && (
              <View style={styles.morePhotosContainer}>
                <Text style={styles.morePhotosText}>
                  +{donation.photos.length - 3}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      <View style={styles.infoSection}>
        <ListItem 
          title={`${donation.quantity} ${donation.unit}`}
          leftIcon="scale"
          iconColor={theme.colors.primary}
          textColor={theme.colors.primary}
          style={styles.infoItem}
        />
        {donation.expiryDate && (
          <ListItem 
            title={`Expires: ${formatExpiryDate(donation.expiryDate)}`}
            leftIcon="calendar"
            iconColor={theme.colors.primary}
            textColor={theme.colors.primary}
            style={styles.infoItem}
          />
        )}
        {donation.category && (
          <ListItem 
            title={`Category: ${donation.category}`}
            leftIcon="tag"
            iconColor={theme.colors.primary}
            textColor={theme.colors.primary}
            style={styles.infoItem}
          />
        )}
        {donation.donor && (
          <ListItem 
            title={`Donor: ${getDonorName(donation.donor)}`}
            leftIcon="account"
            iconColor={theme.colors.primary}
            textColor={theme.colors.primary}
            style={styles.infoItem}
          />
        )}
        {donation.location && (
          <ListItem 
            title={`Location: ${donation.location}`}
            leftIcon="map-marker"
            iconColor={theme.colors.primary}
            textColor={theme.colors.primary}
            style={styles.infoItem}
          />
        )}
      </View>

      {showActions && !isInactiveStatus && (
        <View style={styles.actionsContainer}>
          <ActionButton 
            title="Share"
            icon="share"
            onPress={() => {}}
            variant="outline"
            containerStyle={styles.actionButton}
          />
        </View>
      )}
    </Card>
  );
};

export default DonationItem; 