import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useMatching } from '../../hooks/useMatching';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { MatchingPreferences } from '../../types/matching';

const FOOD_CATEGORIES = [
  { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables', icon: 'food-apple' },
  { value: 'BAKERY_ITEMS', label: 'Bakery Items', icon: 'bread-slice' },
  { value: 'DAIRY_PRODUCTS', label: 'Dairy Products', icon: 'bottle-wine' },
  { value: 'MEAT_SEAFOOD', label: 'Meat & Seafood', icon: 'food-drumstick' },
  { value: 'PREPARED_MEALS', label: 'Prepared Meals', icon: 'food' },
  { value: 'PACKAGED_FOODS', label: 'Packaged Foods', icon: 'package-variant' },
  { value: 'BEVERAGES', label: 'Beverages', icon: 'cup' },
  { value: 'FROZEN_FOODS', label: 'Frozen Foods', icon: 'snowflake' },
  { value: 'GRAINS_CEREALS', label: 'Grains & Cereals', icon: 'wheat' },
  { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices', icon: 'shaker' },
  { value: 'OTHER', label: 'Other', icon: 'dots-horizontal' }
];

const DIETARY_OPTIONS = [
  { value: 'vegetarian', label: 'Vegetarian', icon: 'leaf' },
  { value: 'vegan', label: 'Vegan', icon: 'leaf-circle' },
  { value: 'gluten-free', label: 'Gluten-Free', icon: 'wheat-off' },
  { value: 'dairy-free', label: 'Dairy-Free', icon: 'bottle-wine-off' },
  { value: 'nut-free', label: 'Nut-Free', icon: 'peanut-off' },
  { value: 'organic', label: 'Organic', icon: 'leaf-circle-outline' },
  { value: 'local', label: 'Local', icon: 'map-marker' },
  { value: 'halal', label: 'Halal', icon: 'islam' },
  { value: 'kosher', label: 'Kosher', icon: 'star-david' }
];

const URGENCY_LEVELS = [
  { value: 'LOW', label: 'Low', color: '#4CAF50' },
  { value: 'MEDIUM', label: 'Medium', color: '#FF9800' },
  { value: 'HIGH', label: 'High', color: '#F44336' },
  { value: 'URGENT', label: 'Urgent', color: '#9C27B0' }
];

const PersonalizedPreferencesScreen: React.FC = () => {
  const { theme } = useTheme();
  const { 
    getMatchingPreferences, 
    updateMatchingPreferences, 
    resetMatchingPreferences,
    loading 
  } = useMatching();

  const [preferences, setPreferences] = useState<MatchingPreferences>({
    dietary: [],
    categories: [],
    maxDistance: 10,
    preferredTimes: [],
    preferredDays: []
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const prefs = await getMatchingPreferences();
      setPreferences(prefs);
    } catch (error) {
      console.error('Error loading preferences:', error);
      Alert.alert('Error', 'Failed to load preferences. Please try again.');
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await updateMatchingPreferences(preferences);
      setHasChanges(false);
      Alert.alert('Success', 'Your personalized preferences have been saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Preferences',
      'Are you sure you want to reset all your preferences to default?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetMatchingPreferences();
              await loadPreferences();
              setHasChanges(false);
              Alert.alert('Success', 'Preferences have been reset to default.');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset preferences. Please try again.');
            }
          }
        }
      ]
    );
  };

  const toggleArrayItem = (array: string[], item: string, setter: (items: string[]) => void) => {
    const newArray = array.includes(item)
      ? array.filter(i => i !== item)
      : [...array, item];
    setter(newArray);
    setHasChanges(true);
  };

  const updateDistance = (distance: number) => {
    setPreferences(prev => ({ ...prev, maxDistance: distance }));
    setHasChanges(true);
  };

  const renderCategoryChip = (category: typeof FOOD_CATEGORIES[0], isSelected: boolean) => (
    <TouchableOpacity
      key={category.value}
      style={[
        styles.categoryChip,
        {
          backgroundColor: isSelected ? theme.colors.primary : theme.colors.input,
          borderColor: isSelected ? theme.colors.primary : theme.colors.border,
        }
      ]}
      onPress={() => toggleArrayItem(
        preferences.categories,
        category.value,
        (items) => setPreferences(prev => ({ ...prev, categories: items }))
      )}
    >
      <MaterialCommunityIcons 
        name={category.icon} 
        size={20} 
        color={isSelected ? '#fff' : theme.colors.textPrimary} 
      />
      <Text style={[
        styles.categoryChipText,
        { color: isSelected ? '#fff' : theme.colors.textPrimary }
      ]}>
        {category.label}
      </Text>
    </TouchableOpacity>
  );

  const renderDietaryChip = (dietary: typeof DIETARY_OPTIONS[0], isSelected: boolean) => (
    <TouchableOpacity
      key={dietary.value}
      style={[
        styles.dietaryChip,
        {
          backgroundColor: isSelected ? theme.colors.primary : theme.colors.input,
          borderColor: isSelected ? theme.colors.primary : theme.colors.border,
        }
      ]}
      onPress={() => toggleArrayItem(
        preferences.dietary,
        dietary.value,
        (items) => setPreferences(prev => ({ ...prev, dietary: items }))
      )}
    >
      <MaterialCommunityIcons 
        name={dietary.icon} 
        size={18} 
        color={isSelected ? '#fff' : theme.colors.textPrimary} 
      />
      <Text style={[
        styles.dietaryChipText,
        { color: isSelected ? '#fff' : theme.colors.textPrimary }
      ]}>
        {dietary.label}
      </Text>
    </TouchableOpacity>
  );

  const renderUrgencyChip = (urgency: typeof URGENCY_LEVELS[0], isSelected: boolean) => (
    <TouchableOpacity
      key={urgency.value}
      style={[
        styles.urgencyChip,
        {
          backgroundColor: isSelected ? urgency.color : theme.colors.input,
          borderColor: isSelected ? urgency.color : theme.colors.border,
        }
      ]}
      onPress={() => toggleArrayItem(
        preferences.urgency || [],
        urgency.value,
        (items) => setPreferences(prev => ({ ...prev, urgency: items }))
      )}
    >
      <Text style={[
        styles.urgencyChipText,
        { color: isSelected ? '#fff' : theme.colors.textPrimary }
      ]}>
        {urgency.label}
      </Text>
    </TouchableOpacity>
  );

  const renderSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
        {title}
      </Text>
      {children}
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          Loading preferences...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Personalized Preferences
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Customize your food matching experience
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Food Categories */}
        {renderSection(
          'Preferred Food Categories',
          <View style={styles.chipContainer}>
            {FOOD_CATEGORIES.map(category => 
              renderCategoryChip(category, preferences.categories.includes(category.value))
            )}
          </View>
        )}

        {/* Dietary Preferences */}
        {renderSection(
          'Dietary Preferences',
          <View style={styles.chipContainer}>
            {DIETARY_OPTIONS.map(dietary => 
              renderDietaryChip(dietary, preferences.dietary.includes(dietary.value))
            )}
          </View>
        )}

        {/* Urgency Levels */}
        {renderSection(
          'Preferred Urgency Levels',
          <View style={styles.chipContainer}>
            {URGENCY_LEVELS.map(urgency => 
              renderUrgencyChip(urgency, (preferences.urgency || []).includes(urgency.value))
            )}
          </View>
        )}

        {/* Distance */}
        {renderSection(
          'Maximum Distance',
          <View>
            <Text style={[styles.distanceLabel, { color: theme.colors.textSecondary }]}>
              {preferences.maxDistance} kilometers
            </Text>
            <View style={styles.distanceContainer}>
              {[5, 10, 25, 50, 100].map(distance => (
                <TouchableOpacity
                  key={distance}
                  style={[
                    styles.distanceButton,
                    {
                      backgroundColor: preferences.maxDistance === distance 
                        ? theme.colors.primary 
                        : theme.colors.input,
                      borderColor: preferences.maxDistance === distance 
                        ? theme.colors.primary 
                        : theme.colors.border,
                    }
                  ]}
                  onPress={() => updateDistance(distance)}
                >
                  <Text style={[
                    styles.distanceButtonText,
                    { 
                      color: preferences.maxDistance === distance 
                        ? '#fff' 
                        : theme.colors.textPrimary 
                    }
                  ]}>
                    {distance} km
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.resetButton, { backgroundColor: theme.colors.error + '20' }]}
            onPress={handleReset}
          >
            <MaterialCommunityIcons name="refresh" size={20} color={theme.colors.error} />
            <Text style={[styles.resetButtonText, { color: theme.colors.error }]}>
              Reset to Default
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.saveButton, 
              { 
                backgroundColor: hasChanges ? theme.colors.primary : theme.colors.input,
                opacity: hasChanges ? 1 : 0.5
              }
            ]}
            onPress={handleSave}
            disabled={!hasChanges || saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <MaterialCommunityIcons 
                name="content-save" 
                size={20} 
                color={hasChanges ? '#fff' : theme.colors.textSecondary} 
              />
            )}
            <Text style={[
              styles.saveButtonText, 
              { 
                color: hasChanges ? '#fff' : theme.colors.textSecondary 
              }
            ]}>
              {saving ? 'Saving...' : 'Save Preferences'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    padding: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 24,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 8,
    gap: 6,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
  },
  dietaryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
    gap: 4,
  },
  dietaryChipText: {
    fontSize: 12,
    fontWeight: '500',
  },
  urgencyChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  urgencyChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  distanceLabel: {
    fontSize: 16,
    marginBottom: 12,
  },
  distanceContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  distanceButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  distanceButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  resetButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  saveButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PersonalizedPreferencesScreen;
