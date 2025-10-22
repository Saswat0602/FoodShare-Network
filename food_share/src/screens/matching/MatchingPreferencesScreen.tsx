import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useMatching } from '../../hooks/useMatching';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { MatchingPreferences } from '../../types/matching';

const FOOD_CATEGORIES = [
  'FRUITS_VEGETABLES',
  'BAKERY_ITEMS',
  'DAIRY_PRODUCTS',
  'MEAT_SEAFOOD',
  'PREPARED_MEALS',
  'PACKAGED_FOODS',
  'BEVERAGES',
  'FROZEN_FOODS',
  'GRAINS_CEREALS',
  'CONDIMENTS_SPICES',
  'OTHER'
];

const DIETARY_OPTIONS = [
  'vegetarian',
  'vegan',
  'gluten-free',
  'dairy-free',
  'nut-free',
  'organic',
  'local',
  'halal',
  'kosher'
];

const TIME_PREFERENCES = [
  'morning',
  'afternoon',
  'evening',
  'night'
];

const DAY_PREFERENCES = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
];

const MatchingPreferencesScreen: React.FC = () => {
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

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const prefs = await getMatchingPreferences();
      setPreferences(prefs);
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const handleSave = async () => {
    try {
      await updateMatchingPreferences(preferences);
      setHasChanges(false);
      Alert.alert('Success', 'Your preferences have been saved!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save preferences. Please try again.');
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Reset Preferences',
      'Are you sure you want to reset all your matching preferences?',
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

  const renderChip = (item: string, isSelected: boolean, onPress: () => void) => (
    <TouchableOpacity
      key={item}
      style={[
        styles.chip,
        {
          backgroundColor: isSelected ? theme.colors.primary : theme.colors.input,
          borderColor: isSelected ? theme.colors.primary : theme.colors.border,
        }
      ]}
      onPress={onPress}
    >
      <Text style={[
        styles.chipText,
        { color: isSelected ? '#fff' : theme.colors.textPrimary }
      ]}>
        {item.replace(/_/g, ' ')}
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

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          Matching Preferences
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
              renderChip(
                category,
                preferences.categories.includes(category),
                () => toggleArrayItem(
                  preferences.categories,
                  category,
                  (items) => setPreferences(prev => ({ ...prev, categories: items }))
                )
              )
            )}
          </View>
        )}

        {/* Dietary Preferences */}
        {renderSection(
          'Dietary Preferences',
          <View style={styles.chipContainer}>
            {DIETARY_OPTIONS.map(dietary => 
              renderChip(
                dietary,
                preferences.dietary.includes(dietary),
                () => toggleArrayItem(
                  preferences.dietary,
                  dietary,
                  (items) => setPreferences(prev => ({ ...prev, dietary: items }))
                )
              )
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

        {/* Time Preferences */}
        {renderSection(
          'Preferred Times',
          <View style={styles.chipContainer}>
            {TIME_PREFERENCES.map(time => 
              renderChip(
                time,
                preferences.preferredTimes.includes(time),
                () => toggleArrayItem(
                  preferences.preferredTimes,
                  time,
                  (items) => setPreferences(prev => ({ ...prev, preferredTimes: items }))
                )
              )
            )}
          </View>
        )}

        {/* Day Preferences */}
        {renderSection(
          'Preferred Days',
          <View style={styles.chipContainer}>
            {DAY_PREFERENCES.map(day => 
              renderChip(
                day,
                preferences.preferredDays.includes(day),
                () => toggleArrayItem(
                  preferences.preferredDays,
                  day,
                  (items) => setPreferences(prev => ({ ...prev, preferredDays: items }))
                )
              )
            )}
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
            disabled={!hasChanges || loading}
          >
            <MaterialCommunityIcons 
              name="content-save" 
              size={20} 
              color={hasChanges ? '#fff' : theme.colors.textSecondary} 
            />
            <Text style={[
              styles.saveButtonText, 
              { 
                color: hasChanges ? '#fff' : theme.colors.textSecondary 
              }
            ]}>
              {loading ? 'Saving...' : 'Save Preferences'}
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
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 8,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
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

export default MatchingPreferencesScreen;
