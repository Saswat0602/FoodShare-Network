import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../contexts/ThemeContext';
import { User } from '../../types';
import { mapBackendToFrontendRole } from '../../types/auth';

interface ProfileHeaderProps {
  user: User;
  onSettingsPress?: () => void;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({ user, onSettingsPress }) => {
  const { theme } = useTheme();
  
  const getRoleDisplay = (role: string) => {
    // First convert backend role to frontend role
    const frontendRole = mapBackendToFrontendRole(role as any);
    
    switch (frontendRole) {
      case 'both':
        return 'Donor & Recipient';
      case 'donor':
        return 'Food Donor';
      case 'recipient':
        return 'Food Recipient';
      case 'volunteer':
        return 'Volunteer';
      default:
        return role.toUpperCase();
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }} />
        {onSettingsPress && (
          <TouchableOpacity onPress={onSettingsPress} style={styles.settingsBtn}>
            <MaterialIcons name="settings" size={26} color={theme.colors.primary} />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.centerContent}>
        <Image source={{ uri: user.profilePhoto }} style={styles.avatar} />
        <Text style={[styles.name, { color: theme.colors.primary }]}>{user.fullName}</Text>
        <Text style={styles.role}>{user.role ? getRoleDisplay(user.role) : '-'}</Text>
        <Text style={styles.email}>{user.email}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginHorizontal: 0,
    marginTop: 0,
    marginBottom: 8,
    padding: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 8,
  },
  settingsBtn: {
    padding: 4,
    borderRadius: 20,
  },
  centerContent: {
    alignItems: 'center',
    paddingBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: '#eee',
  },
  name: { fontSize: 22, fontWeight: 'bold', marginBottom: 2 },
  role: { fontSize: 14, color: '#888', marginBottom: 2 },
  email: { fontSize: 12, color: '#888' },
});

export default ProfileHeader; 