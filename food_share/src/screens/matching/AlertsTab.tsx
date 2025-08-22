import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { AlertsTabStyles } from './SmartMatchingScreenStyles';

interface Alert {
  id: string;
  type: 'match' | 'reminder' | 'rating';
  title: string;
  description: string;
  time: string;
  icon: string;
  iconColor: string;
}

const AlertsTab: React.FC = () => {
  const { theme } = useTheme();
  const [alertSettings, setAlertSettings] = useState({
    newMatches: true,
    urgency: true,
    pickup: false,
  });

  const mockAlerts: Alert[] = [
    {
      id: '1',
      type: 'match',
      title: 'New High-Priority Match',
      description: 'Fresh vegetables available near you with 95% match score',
      time: '2 minutes ago',
      icon: 'bell',
      iconColor: '#4CAF50',
    },
    {
      id: '2',
      type: 'reminder',
      title: 'Urgent Pickup Reminder',
      description: 'Your claimed donation expires in 2 hours',
      time: '15 minutes ago',
      icon: 'clock',
      iconColor: '#FF9800',
    },
    {
      id: '3',
      type: 'rating',
      title: 'Donor Rating Update',
      description: 'Sarah Johnson\'s rating improved to 4.9 stars',
      time: '1 hour ago',
      icon: 'star',
      iconColor: '#2196F3',
    },
  ];

  const settingsConfig = [
    {
      id: 'newMatches' as keyof typeof alertSettings,
      title: 'New Match Alerts',
      description: 'Get notified when new matches are available',
    },
    {
      id: 'urgency' as keyof typeof alertSettings,
      title: 'Urgency Alerts',
      description: 'Get notified for high-urgency donations',
    },
    {
      id: 'pickup' as keyof typeof alertSettings,
      title: 'Pickup Reminders',
      description: 'Reminders for claimed donations',
    },
  ];

  const toggleSetting = (settingId: keyof typeof alertSettings) => {
    setAlertSettings(prev => ({
      ...prev,
      [settingId]: !prev[settingId]
    }));
  };

  const renderAlertItem = (alert: Alert) => (
    <View key={alert.id} style={AlertsTabStyles.alertItem}>
      <View style={[AlertsTabStyles.alertIcon, { backgroundColor: alert.iconColor + '20' }]}>
        <Icon name={alert.icon as any} size={20} color={alert.iconColor} />
      </View>
      <View style={AlertsTabStyles.alertContent}>
        <Text style={[AlertsTabStyles.alertTitle, { color: theme.colors.textPrimary }]}>
          {alert.title}
        </Text>
        <Text style={[AlertsTabStyles.alertDescription, { color: theme.colors.textSecondary }]}>
          {alert.description}
        </Text>
        <Text style={[AlertsTabStyles.alertTime, { color: theme.colors.textSecondary }]}>
          {alert.time}
        </Text>
      </View>
    </View>
  );

  const renderSettingItem = (setting: typeof settingsConfig[0]) => (
    <View key={setting.id} style={AlertsTabStyles.settingItem}>
      <View style={AlertsTabStyles.settingInfo}>
        <Text style={[AlertsTabStyles.settingTitle, { color: theme.colors.textPrimary }]}>
          {setting.title}
        </Text>
        <Text style={[AlertsTabStyles.settingDescription, { color: theme.colors.textSecondary }]}>
          {setting.description}
        </Text>
      </View>
      <TouchableOpacity 
        style={[
          AlertsTabStyles.toggle, 
          { backgroundColor: alertSettings[setting.id] ? theme.colors.primary : '#E5E7EB' }
        ]}
        onPress={() => toggleSetting(setting.id)}
      >
        <View 
          style={[
            AlertsTabStyles.toggleThumb,
            {
              transform: [{ translateX: alertSettings[setting.id] ? 16 : 0 }]
            }
          ]} 
        />
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView 
      style={AlertsTabStyles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}
    >
      {/* Active Alerts */}
      <View style={[AlertsTabStyles.section, {}]}>
        <Text style={[AlertsTabStyles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Active Alerts
        </Text>
        <View style={AlertsTabStyles.alertsList}>
          {mockAlerts.map(renderAlertItem)}
        </View>
      </View>

      {/* Alert Settings */}
      <View style={[AlertsTabStyles.section, {}]}>
        <Text style={[AlertsTabStyles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Alert Settings
        </Text>
        <View style={AlertsTabStyles.alertSettings}>
          {settingsConfig.map(renderSettingItem)}
        </View>
      </View>
    </ScrollView>
  );
};

export default AlertsTab;
