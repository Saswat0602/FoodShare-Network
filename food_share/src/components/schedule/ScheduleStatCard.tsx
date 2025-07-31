import React from 'react';
import { View, Text } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface ScheduleStatCardProps {
  icon: string;
  value: number;
  label: string;
  iconColor: string;
}

const ScheduleStatCard: React.FC<ScheduleStatCardProps> = ({
  icon,
  value,
  label,
  iconColor,
}) => {
  const { theme } = useTheme();

  return (
    <View style={{ 
      backgroundColor: theme.colors.surface,
      borderRadius: 12,
      padding: 16,
      flex: 1,
      marginHorizontal: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    }}>
      <View style={{ 
        flexDirection: 'row', 
        alignItems: 'center', 
        marginBottom: 8 
      }}>
        <MaterialCommunityIcons name={icon as any} size={20} color={iconColor} />
        <Text style={{ 
          fontSize: 24, 
          fontWeight: '700', 
          color: theme.colors.textPrimary,
          marginLeft: 8
        }}>
          {value}
        </Text>
      </View>
      <Text style={{ 
        fontSize: 12, 
        color: theme.colors.textSecondary,
        fontWeight: '500'
      }}>
        {label}
      </Text>
    </View>
  );
};

export default ScheduleStatCard; 