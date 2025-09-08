import React from 'react';
import { View, Text, ViewStyle, TextStyle } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface StatusBadgeProps {
  status: string;
  size?: 'small' | 'medium' | 'large';
  variant?: 'filled' | 'outlined';
  containerStyle?: ViewStyle;
  textStyle?: TextStyle;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'medium',
  variant = 'filled',
  containerStyle,
  textStyle,
}) => {
  const { theme } = useTheme();

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'available':
      case 'scheduled':
      case 'delivered':
        return '#4CAF50'; // Green
      case 'in_progress':
      case 'reserved':
        return '#FF8F00'; // Amber
      case 'picked_up':
      case 'claimed':
        return '#2E7D32'; // Dark green
      case 'expired':
        return '#6b7280'; // Gray for expired
      case 'cancelled':
        return '#ef4444'; // Red for cancelled (darker for visibility)
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'available':
        return 'check-circle';
      case 'scheduled':
        return 'calendar-clock';
      case 'delivered':
        return 'truck-check';
      case 'in_progress':
        return 'clock-outline';
      case 'reserved':
        return 'bookmark';
      case 'picked_up':
      case 'claimed':
        return 'handshake';
      case 'expired':
        return 'clock-alert';
      case 'cancelled':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: 8,
          fontSize: 10,
        };
      case 'large':
        return {
          paddingHorizontal: 12,
          paddingVertical: 8,
          borderRadius: 16,
          fontSize: 14,
        };
      default: // medium
        return {
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 12,
          fontSize: 12,
        };
    }
  };

  const statusColor = getStatusColor(status);
  const statusIcon = getStatusIcon(status);
  const sizeStyles = getSizeStyles();

  const getIconSize = () => {
    switch (size) {
      case 'small':
        return 10;
      case 'large':
        return 16;
      default: // medium
        return 12;
    }
  };

  return (
    <View
      style={[
        {
          ...sizeStyles,
          backgroundColor: variant === 'filled' ? statusColor + '20' : 'transparent',
          borderWidth: variant === 'outlined' ? 1 : 0,
          borderColor: statusColor,
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
        },
        containerStyle,
      ]}
    >
      <MaterialCommunityIcons 
        name={statusIcon} 
        size={getIconSize()} 
        color={statusColor}
        style={{ marginRight: 4 }}
      />
      <Text
        style={[
          {
            fontSize: sizeStyles.fontSize,
            fontWeight: '600' as const,
            color: variant === 'filled' ? statusColor : statusColor,
            textTransform: 'uppercase' as const,
          },
          textStyle,
        ]}
      >
        {status.replace('_', ' ')}
      </Text>
    </View>
  );
};

export default StatusBadge; 