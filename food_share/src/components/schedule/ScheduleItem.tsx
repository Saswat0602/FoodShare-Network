import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Card from '../common/Card';
import ListItem from '../common/ListItem';
import ScheduleHeader from './ScheduleHeader';
import ScheduleInfoItem from './ScheduleInfoItem';
import ScheduleMetaInfo from './ScheduleMetaInfo';
import { getScheduleStatusColor, getScheduleStatusIcon, formatScheduleDate } from './ScheduleUtils';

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
  const statusColor = getScheduleStatusColor(item.status);
  const statusIcon = getScheduleStatusIcon(item.status);

  if (variant === 'compact') {
    return (
      <ListItem
        title={item.title}
        subtitle={`${item.location} • ${formatScheduleDate(item.date)}`}
        leftIcon={statusIcon}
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
      <ScheduleHeader
        title={item.title}
        description={item.description}
        status={item.status}
        statusColor={statusColor}
        statusIcon={statusIcon}
      />

      <View style={{ gap: 8, marginBottom: 16 }}>
        <ScheduleInfoItem 
          title={item.location}
          leftIcon="map-marker"
          statusColor={statusColor}
        />
        <ScheduleInfoItem 
          title={formatScheduleDate(item.date)}
          leftIcon="clock-outline"
          statusColor={statusColor}
        />
        {item.donor && (
          <ScheduleInfoItem 
            title={`Donor: ${item.donor}`}
            leftIcon="account"
            statusColor={statusColor}
          />
        )}
        {item.charity && (
          <ScheduleInfoItem 
            title={`Charity: ${item.charity}`}
            leftIcon="home"
            statusColor={statusColor}
          />
        )}
        {item.volunteer && (
          <ScheduleInfoItem 
            title={`Volunteer: ${item.volunteer}`}
            leftIcon="truck"
            statusColor={statusColor}
          />
        )}
        {item.quantity && item.unit && item.category && (
          <ScheduleInfoItem 
            title={`${item.quantity} ${item.unit} • ${item.category}`}
            leftIcon="scale"
            statusColor={statusColor}
          />
        )}
      </View>

      {showMetaInfo && (
        <ScheduleMetaInfo
          status={item.status}
          category={item.category}
          statusColor={statusColor}
        />
      )}
    </Card>
  );
};

export default ScheduleItem; 