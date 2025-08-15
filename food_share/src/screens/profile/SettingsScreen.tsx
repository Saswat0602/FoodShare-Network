import React, { useState } from 'react';
import { View, Text, Switch, ScrollView, TouchableOpacity } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import styles from './SettingsScreenStyles';
import { useProfile } from '../../hooks/useProfile';

const SettingsScreen: React.FC<any> = ({ navigation }) => {
  const { theme, themeMode, setThemeMode } = useTheme();
  const { profile } = useProfile();
  
  // Use real user preferences or default values
  const [notifications, setNotifications] = useState({
    push: true,
    email: true,
    sms: false,
    newDonations: true,
    pickupUpdates: true,
    ratings: true,
    // Use default values since profile doesn't have preferences
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>
      {/* Header with Gradient Background - Same as ProfileScreen */}
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.primary + 'CC', theme.colors.primary + '88']}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Settings</Text>
          <View style={styles.placeholderButton} />
        </View>
      </LinearGradient>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* General Settings Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>General Settings</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="moon" size={20} color="#10b981" />
              </View>
              <Text style={styles.settingLabel}>Dark Mode</Text>
            </View>
            <Switch
              value={themeMode === 'dark'}
              onValueChange={v => setThemeMode(v ? 'dark' : 'light')}
              thumbColor={theme.colors.primary}
              trackColor={{ false: '#e5e7eb', true: theme.colors.primary + '40' }}
            />
          </View>
        </View>

        {/* Notification Preferences Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notification Preferences</Text>
          {Object.entries(notifications).map(([key, value]) => (
            <View key={key} style={styles.settingItem}>
              <View style={styles.settingLeft}>
                <View style={styles.settingIcon}>
                  <Ionicons 
                    name={
                      key === 'push' ? 'notifications' :
                      key === 'email' ? 'mail' :
                      key === 'sms' ? 'chatbubble' :
                      key === 'newDonations' ? 'gift' :
                      key === 'pickupUpdates' ? 'car' :
                      key === 'ratings' ? 'star' :
                      'notifications'
                    } 
                    size={20} 
                    color="#3b82f6" 
                  />
                </View>
                <Text style={styles.settingLabel}>
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </Text>
              </View>
              <Switch
                value={!!value}
                onValueChange={v => setNotifications((n: any) => ({ ...n, [key]: v }))}
                thumbColor={theme.colors.primary}
                trackColor={{ false: '#e5e7eb', true: theme.colors.primary + '40' }}
              />
            </View>
          ))}
        </View>

        {/* Account Settings Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account Settings</Text>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="person" size={20} color="#8b5cf6" />
              </View>
              <Text style={styles.settingLabel}>Edit Profile</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="lock-closed" size={20} color="#ef4444" />
              </View>
              <Text style={styles.settingLabel}>Privacy & Security</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="help-circle" size={20} color="#f59e0b" />
              </View>
              <Text style={styles.settingLabel}>Help & Support</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#9ca3af" />
          </TouchableOpacity>
        </View>

        {/* About Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>About</Text>
          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIcon}>
                <Ionicons name="information-circle" size={20} color="#10b981" />
              </View>
              <Text style={styles.settingLabel}>App Version</Text>
            </View>
            <Text style={styles.versionText}>v1.0.0</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default SettingsScreen; 