import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useSelector } from 'react-redux';
import { RootState } from '../../redux/store';
import { userService } from '../../services/userService';
import { mapBackendToFrontendRole, mapFrontendToBackendRole } from '../../types/auth';

interface RoleOption {
  role: string;
  name: string;
  description: string;
  capabilities: string[];
  icon: string;
  color: string;
}

const RoleChangeScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const user = useSelector((state: RootState) => state.auth.user);
  const [loading, setLoading] = useState(false);
  const [availableRoles, setAvailableRoles] = useState<RoleOption[]>([]);
  const [currentRole, setCurrentRole] = useState<string>('');

  // Role definitions
  const roleDefinitions: { [key: string]: RoleOption } = {
    DONOR: {
      role: 'DONOR',
      name: 'Food Donor',
      description: 'Share surplus food with those in need',
      capabilities: ['Create donations', 'Manage pickup schedules', 'Track donation history'],
      icon: 'gift',
      color: '#4CAF50'
    },
    RECIPIENT: {
      role: 'RECIPIENT',
      name: 'Food Recipient',
      description: 'Receive food donations from generous donors',
      capabilities: ['Browse donations', 'Claim food', 'Schedule pickups'],
      icon: 'people',
      color: '#2196F3'
    },
    BOTH: {
      role: 'BOTH',
      name: 'Donor & Recipient',
      description: 'Share food when you have surplus and receive when you need',
      capabilities: ['Create donations', 'Browse donations', 'Claim food', 'Volunteer'],
      icon: 'swap-horiz',
      color: '#FF9800'
    },
    VOLUNTEER: {
      role: 'VOLUNTEER',
      name: 'Volunteer',
      description: 'Help coordinate pickups and support the community',
      capabilities: ['Coordinate pickups', 'Route planning', 'Community outreach'],
      icon: 'volunteer-activism',
      color: '#9C27B0'
    },
    ADMIN: {
      role: 'ADMIN',
      name: 'Administrator',
      description: 'Manage platform operations and user accounts',
      capabilities: ['User management', 'Content moderation', 'System administration'],
      icon: 'admin-panel-settings',
      color: '#F44336'
    }
  };

  useEffect(() => {
    if (user?.role) {
      setCurrentRole(user.role);
      // Filter out current role from available options
      const allRoles = Object.values(roleDefinitions);
      const available = allRoles.filter(role => role.role !== user.role);
      setAvailableRoles(available);
    }
  }, [user]);

  const handleRoleChange = async (newRole: string) => {
    Alert.alert(
      'Change Role',
      `Are you sure you want to change your role to "${roleDefinitions[newRole]?.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Change Role',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              const response = await userService.changeRole({
                newRole: newRole,
                reason: 'User requested role change',
                updateCapabilities: true
              });
              
              Alert.alert(
                'Success',
                `Your role has been changed to "${roleDefinitions[newRole]?.name}"`,
                [
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack()
                  }
                ]
              );
            } catch (error: any) {
              Alert.alert('Error', error?.message || 'Failed to change role. Please try again.');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const getCurrentRoleInfo = () => {
    return roleDefinitions[currentRole] || roleDefinitions.DONOR;
  };

  return (
    <View style={[
      {
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }
    ]}>
      {/* Header */}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
      }}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ marginRight: 16 }}
        >
          <MaterialIcons name="arrow-back" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={{
          fontSize: 20,
          fontWeight: '600',
          color: theme.colors.textPrimary,
        }}>
          Change Role
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
        {/* Current Role Section */}
        <View style={{
          margin: 20,
          padding: 20,
          backgroundColor: theme.colors.surface,
          borderRadius: 12,
          borderWidth: 2,
          borderColor: getCurrentRoleInfo().color,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: getCurrentRoleInfo().color + '20',
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 12,
            }}>
              <MaterialIcons 
                name={getCurrentRoleInfo().icon as any} 
                size={24} 
                color={getCurrentRoleInfo().color} 
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{
                fontSize: 18,
                fontWeight: '600',
                color: theme.colors.textPrimary,
              }}>
                Current Role: {getCurrentRoleInfo().name}
              </Text>
              <Text style={{
                fontSize: 14,
                color: theme.colors.textSecondary,
                marginTop: 4,
              }}>
                {getCurrentRoleInfo().description}
              </Text>
            </View>
          </View>

          <Text style={{
            fontSize: 14,
            fontWeight: '500',
            color: theme.colors.textPrimary,
            marginBottom: 8,
          }}>
            Your Capabilities:
          </Text>
          {getCurrentRoleInfo().capabilities.map((capability, index) => (
            <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
              <MaterialIcons name="check-circle" size={16} color={getCurrentRoleInfo().color} />
              <Text style={{
                fontSize: 14,
                color: theme.colors.textSecondary,
                marginLeft: 8,
              }}>
                {capability}
              </Text>
            </View>
          ))}
        </View>

        {/* Available Roles Section */}
        <View style={{ margin: 20 }}>
          <Text style={{
            fontSize: 18,
            fontWeight: '600',
            color: theme.colors.textPrimary,
            marginBottom: 16,
          }}>
            Available Roles
          </Text>

          {availableRoles.map((role) => (
            <TouchableOpacity
              key={role.role}
              style={{
                marginBottom: 16,
                padding: 20,
                backgroundColor: theme.colors.surface,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: theme.colors.border,
              }}
              onPress={() => handleRoleChange(role.role)}
              disabled={loading}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                <View style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: role.color + '20',
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 12,
                }}>
                  <MaterialIcons 
                    name={role.icon as any} 
                    size={24} 
                    color={role.color} 
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '600',
                    color: theme.colors.textPrimary,
                  }}>
                    {role.name}
                  </Text>
                  <Text style={{
                    fontSize: 14,
                    color: theme.colors.textSecondary,
                    marginTop: 4,
                  }}>
                    {role.description}
                  </Text>
                </View>
                <MaterialIcons name="chevron-right" size={24} color={theme.colors.textSecondary} />
              </View>

              <Text style={{
                fontSize: 14,
                fontWeight: '500',
                color: theme.colors.textPrimary,
                marginBottom: 8,
              }}>
                Capabilities:
              </Text>
              {role.capabilities.map((capability, index) => (
                <View key={index} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <MaterialIcons name="check" size={16} color={role.color} />
                  <Text style={{
                    fontSize: 14,
                    color: theme.colors.textSecondary,
                    marginLeft: 8,
                  }}>
                    {capability}
                  </Text>
                </View>
              ))}
            </TouchableOpacity>
          ))}
        </View>

        {/* Loading Overlay */}
        {loading && (
          <View style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
            <View style={{
              backgroundColor: theme.colors.surface,
              padding: 20,
              borderRadius: 12,
              alignItems: 'center',
            }}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={{
                fontSize: 16,
                color: theme.colors.textPrimary,
                marginTop: 12,
              }}>
                Changing your role...
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default RoleChangeScreen;
