import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { PreferencesTabStyles } from './SmartMatchingScreenStyles';

const PreferencesTab: React.FC = () => {
  const { theme } = useTheme();
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const dietaryPreferences = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Nut-Free', 'Halal', 'Kosher'];
  const foodCategories = ['vegetables', 'fruits', 'bread', 'dairy', 'meat', 'canned', 'frozen', 'pantry', 'beverages', 'snacks'];

  const handlePreferenceToggle = (pref: string, isCategory: boolean = false) => {
    if (selectedCategories.includes(pref)) {
      setSelectedCategories(selectedCategories.filter(c => c !== pref));
    } else {
      setSelectedCategories([...selectedCategories, pref]);
    }
  };

  return (
    <ScrollView 
      style={PreferencesTabStyles.container} 
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 16, paddingBottom: 20 }}
    >
      {/* Dietary Preferences */}
      <View style={[PreferencesTabStyles.section, {}]}>
        <Text style={[PreferencesTabStyles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Dietary Preferences
        </Text>
        <View style={PreferencesTabStyles.preferencesGrid}>
          {dietaryPreferences.map((pref) => (
            <TouchableOpacity
              key={pref}
              style={[
                PreferencesTabStyles.preferenceChip,
                selectedCategories.includes(pref) && { backgroundColor: theme.colors.primary }
              ]}
              onPress={() => handlePreferenceToggle(pref)}
            >
              <Text style={[
                PreferencesTabStyles.preferenceChipText,
                { color: selectedCategories.includes(pref) ? theme.colors.onPrimary : theme.colors.textSecondary }
              ]}>
                {pref}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Category Preferences */}
      <View style={[PreferencesTabStyles.section, {}]}>
        <Text style={[PreferencesTabStyles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Category Preferences
        </Text>
        <View style={PreferencesTabStyles.preferencesGrid}>
          {foodCategories.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                PreferencesTabStyles.preferenceChip,
                selectedCategories.includes(category) && { backgroundColor: theme.colors.primary }
              ]}
                             onPress={() => handlePreferenceToggle(category)}
            >
              <Text style={[
                PreferencesTabStyles.preferenceChipText,
                { color: selectedCategories.includes(category) ? theme.colors.onPrimary : theme.colors.textSecondary }
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Location Preferences */}
      <View style={[PreferencesTabStyles.section, {}]}>
        <Text style={[PreferencesTabStyles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Location Preferences
        </Text>
        <View style={PreferencesTabStyles.locationPreferences}>
          <View style={PreferencesTabStyles.locationItem}>
            <Icon name="map-marker" size={20} color={theme.colors.primary} />
            <Text style={[PreferencesTabStyles.locationText, { color: theme.colors.textSecondary }]}>
              Maximum distance: 5 km
            </Text>
          </View>
          <View style={PreferencesTabStyles.locationItem}>
            <Icon name="home" size={20} color={theme.colors.primary} />
            <Text style={[PreferencesTabStyles.locationText, { color: theme.colors.textSecondary }]}>
              Preferred pickup locations: Home, Work
            </Text>
          </View>
        </View>
      </View>

      {/* Time Preferences */}
      <View style={[PreferencesTabStyles.section, {}]}>
        <Text style={[PreferencesTabStyles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Pickup Time Preferences
        </Text>
        <View style={PreferencesTabStyles.timePreferences}>
          <View style={PreferencesTabStyles.timeItem}>
            <Icon name="clock-outline" size={20} color={theme.colors.primary} />
            <Text style={[PreferencesTabStyles.timeText, { color: theme.colors.textSecondary }]}>
              Preferred time: 6:00 PM - 9:00 PM
            </Text>
          </View>
          <View style={PreferencesTabStyles.timeItem}>
            <Icon name="calendar" size={20} color={theme.colors.primary} />
            <Text style={[PreferencesTabStyles.timeText, { color: theme.colors.textSecondary }]}>
              Preferred days: Weekends
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default PreferencesTab;
