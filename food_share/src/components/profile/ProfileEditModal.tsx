import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Switch, ScrollView } from 'react-native';
import Modal from '../common/Modal';
import { useTheme } from '../../contexts/ThemeContext';
import { User, UserPreferences, NotificationPreferences } from '../../types';
import Slider from '@react-native-community/slider';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface ProfileEditModalProps {
  visible: boolean;
  onClose: () => void;
  user: User;
  onSave: (data: Partial<User>) => void;
}

const foodCategoryOptions = [
  'fruits', 'vegetables', 'dairy', 'bread', 'canned', 'frozen', 'pantry', 'beverages', 'snacks', 'meals', 'other',
];

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ visible, onClose, user, onSave }) => {
  const { theme } = useTheme();
  const [fullName, setFullName] = useState(user.fullName);
  const [bio, setBio] = useState(user.bio || '');
  const [serviceRadius, setServiceRadius] = useState(user.profile?.serviceRadius || 10);
  const [foodCategories, setFoodCategories] = useState<string[]>(user.profile?.specializations || []);
  const defaultNotifications: NotificationPreferences = {
    email: true,
    push: true,
    sms: false,
    donationAlerts: true,
    claimUpdates: true,
    volunteerOpportunities: true,
    communityUpdates: false,
    newDonations: true,
    pickupUpdates: true,
    ratings: true,
  };
  
  const [notifications, setNotifications] = useState<NotificationPreferences>(
    user.preferences?.notifications ? {
      ...defaultNotifications,
      ...user.preferences.notifications,
    } : defaultNotifications
  );

  const toggleCategory = (cat: string) => {
    setFoodCategories(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
  };

  const handleSave = () => {
    onSave({
      fullName,
      bio,
      profile: user.profile ? {
        ...user.profile,
        serviceRadius,
        specializations: foodCategories,
      } : {
        id: '',
        userId: user.id,
        firstName: (fullName || '').split(' ')[0] || '',
        lastName: (fullName || '').split(' ').slice(1).join(' ') || '',
        serviceRadius,
        specializations: foodCategories,
        canReceiveDonations: true,
        canMakeDonations: true,
        canVolunteer: true,
        isPublic: true,
        showEmail: true,
        showPhone: true,
        showAddress: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      preferences: user.preferences ? {
        ...user.preferences,
        notifications,
      } : {
        notifications,
        serviceRadius,
        foodCategories,
        privacy: {
          showProfile: true,
          showDonations: true,
          showClaims: true,
          showLocation: true,
        },
        matching: {
          autoMatch: true,
          maxDistance: 10,
          preferredCategories: [],
          preferredOrganizations: [],
        },
      },
    });
    onClose();
  };

  const notificationKeys: (keyof NotificationPreferences)[] = [
    'email',
    'push',
    'sms',
    'donationAlerts',
    'claimUpdates',
    'volunteerOpportunities',
    'communityUpdates',
    'newDonations',
    'pickupUpdates',
    'ratings',
  ];

  return (
    <Modal visible={visible} onClose={onClose} title="Edit Profile">
      <ScrollView style={{ maxHeight: 400 }}>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Full Name</Text>
        <TextInput
          style={[styles.input, { borderColor: theme.colors.primary }]}
          value={fullName}
          onChangeText={setFullName}
          placeholder="Enter your name"
        />
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>About Me</Text>
        <TextInput
          style={[styles.input, { borderColor: theme.colors.primary, height: 80 }]}
          value={bio}
          onChangeText={setBio}
          placeholder="Tell us about yourself"
          multiline
        />
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Service Radius (km)</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Slider
            style={{ flex: 1 }}
            minimumValue={1}
            maximumValue={50}
            step={1}
            value={serviceRadius}
            onValueChange={setServiceRadius}
            minimumTrackTintColor={theme.colors.primary}
            maximumTrackTintColor="#eee"
          />
          <Text style={{ width: 40, textAlign: 'center', color: theme.colors.primary }}>{serviceRadius}</Text>
        </View>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Food Categories</Text>
        <View style={styles.categoriesWrap}>
          {foodCategoryOptions.map(cat => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryBtn,
                { backgroundColor: foodCategories.includes(cat) ? theme.colors.primary : '#eee' },
              ]}
              onPress={() => toggleCategory(cat)}
            >
              <Text style={{ color: foodCategories.includes(cat) ? '#fff' : '#333' }}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={[styles.label, { color: theme.colors.textSecondary }]}>Notification Preferences</Text>
        {notificationKeys.map((key) => (
          <View key={key} style={styles.switchRow}>
            <Text style={{ flex: 1 }}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</Text>
            <Switch
              value={notifications[key]}
              onValueChange={v => setNotifications((n: NotificationPreferences) => ({ ...n, [key]: v }))}
              trackColor={{ true: theme.colors.primary, false: '#ccc' }}
            />
          </View>
        ))}
        <TouchableOpacity style={[styles.saveBtn, { backgroundColor: theme.colors.primary }]} onPress={handleSave}>
          <MaterialIcons name="save" size={20} color="#fff" />
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </ScrollView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    marginTop: 12,
    marginBottom: 4,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1.2,
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    backgroundColor: '#fafafa',
    marginBottom: 8,
  },
  categoriesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  categoryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    margin: 4,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    padding: 12,
    marginTop: 18,
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
    fontSize: 16,
  },
});

export default ProfileEditModal; 