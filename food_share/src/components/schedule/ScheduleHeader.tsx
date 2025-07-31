import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import StatusBadge from '../common/StatusBadge';
import IconContainer from '../common/IconContainer';

interface ScheduleHeaderProps {
  title: string;
  description: string;
  status: string;
  statusColor: string;
  statusIcon: string;
}

const ScheduleHeader: React.FC<ScheduleHeaderProps> = ({
  title,
  description,
  status,
  statusColor,
  statusIcon,
}) => {
  const { theme } = useTheme();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
      <View style={{ width: 4, height: 40, borderRadius: 2, backgroundColor: statusColor, marginRight: 12 }} />
      <IconContainer 
        name={statusIcon} 
        size={26} 
        color={statusColor} 
        backgroundColor={statusColor + '15'}
        containerStyle={{ marginRight: 12 }}
      />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 20, fontWeight: '700', color: theme.colors.textPrimary, marginBottom: 4 }}>
          {title}
        </Text>
        <Text style={{ fontSize: 14, lineHeight: 20, color: theme.colors.textSecondary }}>
          {description}
        </Text>
      </View>
      <StatusBadge status={status.replace('_', ' ')} size="medium" />
    </View>
  );
};

export default ScheduleHeader; 