import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { FrontendRole } from '../../types/auth';

interface RoleSelectionCardProps {
  role: FrontendRole;
  isSelected: boolean;
  onPress: () => void;
}

const RoleSelectionCard: React.FC<RoleSelectionCardProps> = ({
  role,
  isSelected,
  onPress,
}) => {
  const { theme } = useTheme();

  const getRoleData = () => {
    switch (role) {
      case 'donor':
        return {
          title: 'Food Donor',
          description: 'Share surplus food with those in need',
          icon: 'gift',
        };
      case 'recipient':
        return {
          title: 'Food Recipient',
          description: 'Receive food donations from generous donors',
          icon: 'users',
        };
      case 'both':
        return {
          title: 'Both Donor & Recipient',
          description: 'Share food when you have surplus and receive when you need',
          icon: 'exchange',
        };
      default:
        return {
          title: '',
          description: '',
          icon: '',
        };
    }
  };

  const roleData = getRoleData();

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          borderColor: isSelected ? theme.colors.primary : theme.colors.border,
          backgroundColor: isSelected ? theme.colors.primary + '10' : theme.colors.surface,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.iconContainer, { backgroundColor: theme.colors.primary + '20' }]}>
        <Icon
          name={roleData.icon}
          size={24}
          color={isSelected ? theme.colors.primary : theme.colors.textSecondary}
        />
      </View>
      
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          {roleData.title}
        </Text>
        <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
          {roleData.description}
        </Text>
      </View>
      
      {isSelected && (
        <View style={[styles.checkmark, { backgroundColor: theme.colors.primary }]}>
          <MaterialIcons name="check" size={16} color={theme.colors.onPrimary} />
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default RoleSelectionCard; 