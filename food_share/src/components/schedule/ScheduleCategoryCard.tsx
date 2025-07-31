import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface ScheduleCategoryCardProps {
  title: string;
  subtitle: string;
  icon: string;
  color: string;
  count: number;
  onPress: () => void;
}

const ScheduleCategoryCard: React.FC<ScheduleCategoryCardProps> = ({
  title,
  subtitle,
  icon,
  color,
  count,
  onPress,
}) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={{ 
        backgroundColor: theme.colors.surface,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={{ 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        marginBottom: 12
      }}>
        <View style={{ 
          width: 48, 
          height: 48, 
          borderRadius: 12, 
          backgroundColor: color + '15',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <MaterialCommunityIcons
            name={icon as any}
            size={24}
            color={color}
          />
        </View>
        <View style={{ 
          backgroundColor: color,
          borderRadius: 12,
          paddingHorizontal: 8,
          paddingVertical: 4,
          minWidth: 24,
          alignItems: 'center'
        }}>
          <Text style={{ 
            color: 'white',
            fontSize: 12,
            fontWeight: '600'
          }}>
            {count}
          </Text>
        </View>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ 
          fontSize: 16, 
          fontWeight: '600', 
          color: theme.colors.textPrimary,
          marginBottom: 4
        }}>
          {title}
        </Text>
        <Text style={{ 
          fontSize: 12, 
          color: theme.colors.textSecondary,
          marginBottom: 8
        }}>
          {subtitle}
        </Text>
      </View>

      <View style={{ 
        alignItems: 'flex-end'
      }}>
        <MaterialCommunityIcons
          name="chevron-right"
          size={20}
          color={theme.colors.textSecondary}
        />
      </View>
    </TouchableOpacity>
  );
};

export default ScheduleCategoryCard; 