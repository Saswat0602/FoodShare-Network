import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import ListItem from '../common/ListItem';
import IconContainer from '../common/IconContainer';
import ActionButton from '../common/ActionButton';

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
    donor?: string | { id?: string; fullName?: string; organizationName?: string };
    location?: string;
  };
  variant?: 'compact' | 'detailed' | 'card';
  onPress?: () => void;
  showActions?: boolean;
}

const DonationItem: React.FC<DonationItemProps> = ({
  donation,
  variant = 'detailed',
  onPress,
  showActions = false,
}) => {
  const { theme } = useTheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return '#10b981'; // Emerald green for available
      case 'reserved': return '#f59e0b'; // Amber for reserved
      case 'claimed': return '#3b82f6'; // Blue for claimed
      case 'expired': return '#6b7280'; // Gray for expired
      case 'cancelled': return '#ef4444'; // Red for cancelled (darker for visibility)
      case 'pending': return '#8b5cf6'; // Purple for pending
      case 'urgent': return '#dc2626'; // Dark red for urgent
      default: return '#6b7280'; // Gray for unknown
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available': return 'check-circle';
      case 'reserved': return 'clock-outline';
      case 'claimed': return 'package-variant-closed';
      case 'expired': return 'alert-circle-outline';
      case 'cancelled': return 'close-circle-outline';
      case 'pending': return 'progress-clock';
      case 'urgent': return 'fire';
      default: return 'help-circle-outline';
    }
  };

  const getCategoryColor = (category?: string) => {
    if (!category) return '#6b7280';
    
    // Use consistent color for all categories, but gray for inactive status
    const isInactiveStatus = donation.status === 'expired' || donation.status === 'cancelled';
    return isInactiveStatus ? '#6b7280' : theme.colors.primary; // Gray for inactive, primary for active
  };

  const formatExpiryDate = (date: string) => {
    if (!date) return 'No expiry date';
    return new Date(date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const statusColor = getStatusColor(donation.status);
  
  // Use consistent color for all tags, but gray theme for expired/cancelled
  const isInactiveStatus = donation.status === 'expired' || donation.status === 'cancelled';
  const tagColor = isInactiveStatus ? '#6b7280' : theme.colors.primary; // Gray for inactive, primary for active

  if (variant === 'compact') {
    const categoryColor = getCategoryColor(donation.category);
    
    return (
      <ListItem
        title={donation.title}
        subtitle={`${donation.quantity} ${donation.unit}`}
        leftIcon="food"
        onPress={onPress}
        style={{ 
          backgroundColor: theme.colors.card,
          marginVertical: 4,
          borderRadius: 12,
          padding: 12,
        }}
      />
    );
  }

  if (variant === 'card') {
    const categoryColor = getCategoryColor(donation.category);
    const isInactiveStatus = donation.status === 'expired' || donation.status === 'cancelled';
    
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <Card elevation={2} style={{ 
          marginVertical: 2, 
          overflow: 'hidden',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        }}>
          {donation.photos && donation.photos.length > 0 && (
            <Image 
              source={{ uri: donation.photos[0] }} 
              style={{ width: '100%', height: 120, marginBottom: 8 }}
              resizeMode="cover"
            />
          )}
          <View style={{ padding: 12 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 }}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={{ fontSize: 18, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 }}>
                  {donation.title}
                </Text>
                {donation.category && (
                  <View style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    paddingHorizontal: 8, 
                    paddingVertical: 2, 
                    borderRadius: 12, 
                    backgroundColor: categoryColor + '15',
                    alignSelf: 'flex-start'
                  }}>
                    <MaterialCommunityIcons name="tag" size={12} color={categoryColor} />
                    <Text style={{ fontSize: 10, fontWeight: '600', color: categoryColor, marginLeft: 2, textTransform: 'uppercase' }}>
                      {donation.category}
                    </Text>
                  </View>
                )}
              </View>
              <StatusBadge status={donation.status} size="small" />
            </View>
            <Text style={{ fontSize: 14, lineHeight: 20, color: theme.colors.textSecondary, marginBottom: 8 }}>
              {donation.description}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                paddingHorizontal: 8, 
                paddingVertical: 4, 
                borderRadius: 12, 
                backgroundColor: (isInactiveStatus ? '#6b7280' : theme.colors.primary) + '08',
                flex: 1
              }}>
                <MaterialCommunityIcons name="scale" size={14} color={isInactiveStatus ? '#6b7280' : theme.colors.primary} />
                <Text style={{ fontSize: 12, fontWeight: '500', color: isInactiveStatus ? '#6b7280' : theme.colors.primary, marginLeft: 4 }}>
                  {donation.quantity} {donation.unit}
                </Text>
              </View>
              {donation.expiryDate && (
                <View style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  paddingHorizontal: 8, 
                  paddingVertical: 4, 
                  borderRadius: 12, 
                  backgroundColor: (isInactiveStatus ? '#6b7280' : theme.colors.primary) + '08',
                  flex: 1
                }}>
                  <MaterialCommunityIcons name="calendar-clock" size={14} color={isInactiveStatus ? '#6b7280' : theme.colors.primary} />
                  <Text style={{ fontSize: 12, fontWeight: '500', color: isInactiveStatus ? '#6b7280' : theme.colors.primary, marginLeft: 4 }}>
                    {formatExpiryDate(donation.expiryDate)}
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
    <Card elevation={1} style={{ 
      marginVertical: 2, 
      borderWidth: 1, 
      borderColor: theme.colors.textHint + '20',
      backgroundColor: theme.colors.surface 
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
        <View style={{ width: 4, height: 40, borderRadius: 2, backgroundColor: isInactiveStatus ? '#6b7280' : theme.colors.primary, marginRight: 12 }} />
        <IconContainer 
          name="food" 
          size={26} 
          color={isInactiveStatus ? '#6b7280' : theme.colors.primary} 
          backgroundColor={(isInactiveStatus ? '#6b7280' : theme.colors.primary) + '15'}
          containerStyle={{ marginRight: 12 }}
        />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 }}>
            {donation.title}
          </Text>
          <Text style={{ fontSize: 14, lineHeight: 20, color: theme.colors.textSecondary }}>
            {donation.description}
          </Text>
        </View>
        <StatusBadge status={donation.status} size="medium" />
      </View>

      {donation.photos && donation.photos.length > 0 && (
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontSize: 16, fontWeight: '600', color: theme.colors.textPrimary, marginBottom: 8 }}>
            Photos
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {donation.photos.slice(0, 3).map((photo, index) => (
              <Image 
                key={index}
                source={{ uri: photo }} 
                style={{ width: 80, height: 80, borderRadius: 8 }}
                resizeMode="cover"
              />
            ))}
            {donation.photos.length > 3 && (
              <View style={{ 
                width: 80, 
                height: 80, 
                borderRadius: 8, 
                backgroundColor: tagColor + '15',
                justifyContent: 'center', 
                alignItems: 'center' 
              }}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: tagColor }}>
                  +{donation.photos.length - 3}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      <View style={{ gap: 8, marginBottom: 16 }}>
        <ListItem 
          title={`${donation.quantity} ${donation.unit}`}
          leftIcon="scale"
          iconColor={tagColor}
          textColor={tagColor}
          style={{ 
            backgroundColor: tagColor + '15', 
            padding: 12, 
            borderRadius: 8,
            borderWidth: 1,
            borderColor: tagColor + '20',
            marginBottom: 4
          }}
        />
        {donation.expiryDate && (
          <ListItem 
            title={`Expires: ${formatExpiryDate(donation.expiryDate)}`}
            leftIcon="calendar"
            iconColor={tagColor}
            textColor={tagColor}
            style={{ 
              backgroundColor: tagColor + '15', 
              padding: 12, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: tagColor + '20',
              marginBottom: 4
            }}
          />
        )}
        {donation.category && (
          <ListItem 
            title={`Category: ${donation.category}`}
            leftIcon="tag"
            iconColor={tagColor}
            textColor={tagColor}
            style={{ 
              backgroundColor: tagColor + '15', 
              padding: 12, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: tagColor + '20',
              marginBottom: 4
            }}
          />
        )}
        {donation.donor && (
          <ListItem 
            title={`Donor: ${typeof donation.donor === 'string' ? donation.donor : donation.donor.fullName || donation.donor.organizationName || 'Unknown'}`}
            leftIcon="account"
            iconColor={tagColor}
            textColor={tagColor}
            style={{ 
              backgroundColor: tagColor + '15', 
              padding: 12, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: tagColor + '20',
              marginBottom: 4
            }}
          />
        )}
        {donation.location && (
          <ListItem 
            title={`Location: ${donation.location}`}
            leftIcon="map-marker"
            iconColor={tagColor}
            textColor={tagColor}
            style={{ 
              backgroundColor: tagColor + '15', 
              padding: 12, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: tagColor + '20',
              marginBottom: 4
            }}
          />
        )}
      </View>

      {showActions && !isInactiveStatus && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <ActionButton 
            title="Share"
            icon="share"
            onPress={() => {}}
            variant="outline"
            containerStyle={{ 
              flex: 1,
              elevation: 0,
              shadowOpacity: 0,
              backgroundColor: 'transparent',
              borderColor: tagColor,
            }}
          />
        </View>
      )}
    </Card>
  );
};

export default DonationItem; 