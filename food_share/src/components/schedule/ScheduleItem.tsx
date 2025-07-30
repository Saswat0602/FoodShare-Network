import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import ListItem from '../common/ListItem';
import IconContainer from '../common/IconContainer';

interface ScheduleItemProps {
  item: {
    id: string;
    title: string;
    description: string;
    status: string;
    date: Date;
    location: string;
    donor?: string;
    charity?: string;
    volunteer?: string;
    category?: string;
    quantity?: string;
    unit?: string;
  };
  variant?: 'compact' | 'detailed';
  onPress?: () => void;
  showMetaInfo?: boolean;
}

const ScheduleItem: React.FC<ScheduleItemProps> = ({
  item,
  variant = 'detailed',
  onPress,
  showMetaInfo = true,
}) => {
  const { theme } = useTheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#2E7D32'; // Your primary green
      case 'in_progress': return '#FF6F00'; // Orange (complements green)
      case 'picked_up': return '#FF8F00'; // Amber (warm tone)
      case 'delivered': return '#4CAF50'; // Lighter green (success)
      default: return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return 'calendar-clock';
      case 'in_progress': return 'truck-fast';
      case 'picked_up': return 'package-variant';
      case 'delivered': return 'check-circle';
      default: return 'help-circle';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const statusColor = getStatusColor(item.status);

  if (variant === 'compact') {
    return (
      <ListItem
        title={item.title}
        subtitle={`${item.location} • ${formatDate(item.date)}`}
        leftIcon={getStatusIcon(item.status)}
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

  return (
    <Card elevation={1} style={{ 
      marginVertical: 8, 
      borderWidth: 1, 
      borderColor: theme.colors.textHint + '20',
      backgroundColor: theme.colors.surface 
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
        <View style={{ width: 4, height: 40, borderRadius: 2, backgroundColor: statusColor, marginRight: 12 }} />
        <IconContainer 
          name={getStatusIcon(item.status)} 
          size={26} 
          color={statusColor} 
          backgroundColor={statusColor + '15'}
          containerStyle={{ marginRight: 12 }}
        />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 }}>
            {item.title}
          </Text>
          <Text style={{ fontSize: 14, lineHeight: 20, color: theme.colors.textSecondary }}>
            {item.description}
          </Text>
        </View>
        <StatusBadge status={item.status.replace('_', ' ')} size="medium" />
      </View>

      <View style={{ gap: 8, marginBottom: 16 }}>
        <ListItem 
          title={item.location}
          leftIcon="map-marker"
          style={{ 
            backgroundColor: statusColor + '15', 
            padding: 12, 
            borderRadius: 8,
            borderWidth: 1,
            borderColor: statusColor + '20',
            marginBottom: 4
          }}
        />
        <ListItem 
          title={formatDate(item.date)}
          leftIcon="clock-outline"
          style={{ 
            backgroundColor: statusColor + '15', 
            padding: 12, 
            borderRadius: 8,
            borderWidth: 1,
            borderColor: statusColor + '20',
            marginBottom: 4
          }}
        />
        {item.donor && (
          <ListItem 
            title={`Donor: ${item.donor}`}
            leftIcon="account"
            style={{ 
              backgroundColor: statusColor + '15', 
              padding: 12, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: statusColor + '20',
              marginBottom: 4
            }}
          />
        )}
        {item.charity && (
          <ListItem 
            title={`Charity: ${item.charity}`}
            leftIcon="home"
            style={{ 
              backgroundColor: statusColor + '15', 
              padding: 12, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: statusColor + '20',
              marginBottom: 4
            }}
          />
        )}
        {item.volunteer && (
          <ListItem 
            title={`Volunteer: ${item.volunteer}`}
            leftIcon="truck"
            style={{ 
              backgroundColor: statusColor + '15', 
              padding: 12, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: statusColor + '20',
              marginBottom: 4
            }}
          />
        )}
        {item.quantity && item.unit && item.category && (
          <ListItem 
            title={`${item.quantity} ${item.unit} • ${item.category}`}
            leftIcon="scale"
            style={{ 
              backgroundColor: statusColor + '15', 
              padding: 12, 
              borderRadius: 8,
              borderWidth: 1,
              borderColor: statusColor + '20',
              marginBottom: 4
            }}
          />
        )}
      </View>

      {showMetaInfo && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            paddingHorizontal: 8, 
            paddingVertical: 4, 
            borderRadius: 12, 
            backgroundColor: statusColor + '08',
            flex: 1
          }}>
            <MaterialCommunityIcons name="calendar" size={14} color={statusColor} />
            <Text style={{ fontSize: 12, fontWeight: '500', color: statusColor, marginLeft: 4 }}>
              {item.status}
            </Text>
          </View>
          {item.category && (
            <View style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              paddingHorizontal: 8, 
              paddingVertical: 4, 
              borderRadius: 12, 
              backgroundColor: statusColor + '08',
              flex: 1
            }}>
              <MaterialCommunityIcons name="package-variant" size={14} color={statusColor} />
              <Text style={{ fontSize: 12, fontWeight: '500', color: statusColor, marginLeft: 4 }}>
                {item.category}
              </Text>
            </View>
          )}
        </View>
      )}
    </Card>
  );
};

export default ScheduleItem; 