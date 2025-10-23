import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Switch } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useMatching } from '../../hooks/useMatching';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const FOOD_CATEGORIES = [
  { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables', icon: 'food-apple', color: '#4CAF50' },
  { value: 'BAKERY_ITEMS', label: 'Bakery Items', icon: 'bread-slice', color: '#FF9800' },
  { value: 'DAIRY_PRODUCTS', label: 'Dairy Products', icon: 'bottle-wine', color: '#2196F3' },
  { value: 'MEAT_SEAFOOD', label: 'Meat & Seafood', icon: 'food-drumstick', color: '#F44336' },
  { value: 'PREPARED_MEALS', label: 'Prepared Meals', icon: 'food', color: '#9C27B0' },
  { value: 'PACKAGED_FOODS', label: 'Packaged Foods', icon: 'package-variant', color: '#607D8B' },
  { value: 'BEVERAGES', label: 'Beverages', icon: 'cup', color: '#00BCD4' },
  { value: 'FROZEN_FOODS', label: 'Frozen Foods', icon: 'snowflake', color: '#03A9F4' },
  { value: 'GRAINS_CEREALS', label: 'Grains & Cereals', icon: 'wheat', color: '#8BC34A' },
  { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices', icon: 'shaker', color: '#FF5722' },
  { value: 'OTHER', label: 'Other', icon: 'dots-horizontal', color: '#795548' }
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

const FRESHNESS_LEVELS = [
  { value: 'EXCELLENT', label: 'Excellent', color: '#4CAF50' },
  { value: 'GOOD', label: 'Good', color: '#8BC34A' },
  { value: 'ACCEPTABLE', label: 'Acceptable', color: '#FFC107' }
];

const PreferencesScreen: React.FC = () => {
  const { theme } = useTheme();
  const { 
    getMatchingPreferences, 
    updateMatchingPreferences, 
    resetMatchingPreferences,
    loading 
  } = useMatching();

  const [preferences, setPreferences] = useState({
    preferredCategories: [],
    acceptableCategories: [],
    dietaryRestrictions: [],
    maxDistance: 10.0,
    urgencyPreferences: ['HIGH', 'MEDIUM', 'LOW'],
    freshnessPreferences: ['EXCELLENT', 'GOOD', 'ACCEPTABLE'],
    quantityPreferences: {
      min: 1,
      max: 100,
      unit: 'items'
    },
    timePreferences: {
      preferredHours: ['09:00', '12:00', '15:00', '18:00'],
      maxPickupDelay: 24
    },
    notificationSettings: {
      email: true,
      push: true,
      sms: false,
      frequency: 'immediate'
    },
    algorithmSettings: {
      prioritizeDistance: true,
      prioritizeUrgency: true,
      prioritizeFreshness: true,
      prioritizeQuantity: false
    }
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
      Alert.alert('Success', 'Your preferences have been saved!');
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

  const updateQuantity = (field: 'min' | 'max', value: number) => {
    setPreferences(prev => ({
      ...prev,
      quantityPreferences: {
        ...prev.quantityPreferences,
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const updateTimePreference = (field: 'maxPickupDelay', value: number) => {
    setPreferences(prev => ({
      ...prev,
      timePreferences: {
        ...prev.timePreferences,
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const updateNotification = (field: string, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      notificationSettings: {
        ...prev.notificationSettings,
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const updateAlgorithm = (field: string, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      algorithmSettings: {
        ...prev.algorithmSettings,
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const renderCategoryChip = (category: typeof FOOD_CATEGORIES[0], isSelected: boolean, isPreferred: boolean = true) => (
    <TouchableOpacity
      key={category.value}
      style={[
        styles.categoryChip,
        {
          backgroundColor: isSelected ? category.color : theme.colors.input,
          borderColor: isSelected ? category.color : theme.colors.border,
        }
      ]}
      onPress={() => toggleArrayItem(
        isPreferred ? preferences.preferredCategories : preferences.acceptableCategories,
        category.value,
        (items) => setPreferences(prev => ({ 
          ...prev, 
          [isPreferred ? 'preferredCategories' : 'acceptableCategories']: items 
        }))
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
        preferences.dietaryRestrictions,
        dietary.value,
        (items) => setPreferences(prev => ({ ...prev, dietaryRestrictions: items }))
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
        preferences.urgencyPreferences,
        urgency.value,
        (items) => setPreferences(prev => ({ ...prev, urgencyPreferences: items }))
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

  const renderFreshnessChip = (freshness: typeof FRESHNESS_LEVELS[0], isSelected: boolean) => (
    <TouchableOpacity
      key={freshness.value}
      style={[
        styles.freshnessChip,
        {
          backgroundColor: isSelected ? freshness.color : theme.colors.input,
          borderColor: isSelected ? freshness.color : theme.colors.border,
        }
      ]}
      onPress={() => toggleArrayItem(
        preferences.freshnessPreferences,
        freshness.value,
        (items) => setPreferences(prev => ({ ...prev, freshnessPreferences: items }))
      )}
    >
      <Text style={[
        styles.freshnessChipText,
        { color: isSelected ? '#fff' : theme.colors.textPrimary }
      ]}>
        {freshness.label}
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
          Matching Preferences
        </Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>
          Customize your food matching experience
        </Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Preferred Categories */}
        {renderSection(
          'Preferred Food Categories',
          <View style={styles.chipContainer}>
            {FOOD_CATEGORIES.map(category => 
              renderCategoryChip(category, preferences.preferredCategories.includes(category.value), true)
            )}
          </View>
        )}

        {/* Acceptable Categories */}
        {renderSection(
          'Acceptable Food Categories',
          <View style={styles.chipContainer}>
            {FOOD_CATEGORIES.map(category => 
              renderCategoryChip(category, preferences.acceptableCategories.includes(category.value), false)
            )}
          </View>
        )}

        {/* Dietary Restrictions */}
        {renderSection(
          'Dietary Restrictions',
          <View style={styles.chipContainer}>
            {DIETARY_OPTIONS.map(dietary => 
              renderDietaryChip(dietary, preferences.dietaryRestrictions.includes(dietary.value))
            )}
          </View>
        )}

        {/* Urgency Preferences */}
        {renderSection(
          'Preferred Urgency Levels',
          <View style={styles.chipContainer}>
            {URGENCY_LEVELS.map(urgency => 
              renderUrgencyChip(urgency, preferences.urgencyPreferences.includes(urgency.value))
            )}
          </View>
        )}

        {/* Freshness Preferences */}
        {renderSection(
          'Preferred Freshness Levels',
          <View style={styles.chipContainer}>
            {FRESHNESS_LEVELS.map(freshness => 
              renderFreshnessChip(freshness, preferences.freshnessPreferences.includes(freshness.value))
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

        {/* Quantity Preferences */}
        {renderSection(
          'Quantity Preferences',
          <View style={styles.quantityContainer}>
            <View style={styles.quantityRow}>
              <Text style={[styles.quantityLabel, { color: theme.colors.textSecondary }]}>
                Minimum: {preferences.quantityPreferences.min}
              </Text>
              <View style={styles.quantityButtons}>
                <TouchableOpacity
                  style={[styles.quantityButton, { backgroundColor: theme.colors.input }]}
                  onPress={() => updateQuantity('min', Math.max(1, preferences.quantityPreferences.min - 1))}
                >
                  <Text style={[styles.quantityButtonText, { color: theme.colors.textPrimary }]}>-</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.quantityButton, { backgroundColor: theme.colors.input }]}
                  onPress={() => updateQuantity('min', preferences.quantityPreferences.min + 1)}
                >
                  <Text style={[styles.quantityButtonText, { color: theme.colors.textPrimary }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.quantityRow}>
              <Text style={[styles.quantityLabel, { color: theme.colors.textSecondary }]}>
                Maximum: {preferences.quantityPreferences.max}
              </Text>
              <View style={styles.quantityButtons}>
                <TouchableOpacity
                  style={[styles.quantityButton, { backgroundColor: theme.colors.input }]}
                  onPress={() => updateQuantity('max', Math.max(preferences.quantityPreferences.min, preferences.quantityPreferences.max - 1))}
                >
                  <Text style={[styles.quantityButtonText, { color: theme.colors.textPrimary }]}>-</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.quantityButton, { backgroundColor: theme.colors.input }]}
                  onPress={() => updateQuantity('max', preferences.quantityPreferences.max + 1)}
                >
                  <Text style={[styles.quantityButtonText, { color: theme.colors.textPrimary }]}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Time Preferences */}
        {renderSection(
          'Time Preferences',
          <View>
            <Text style={[styles.timeLabel, { color: theme.colors.textSecondary }]}>
              Maximum Pickup Delay: {preferences.timePreferences.maxPickupDelay} hours
            </Text>
            <View style={styles.timeContainer}>
              {[6, 12, 24, 48, 72].map(hours => (
                <TouchableOpacity
                  key={hours}
                  style={[
                    styles.timeButton,
                    {
                      backgroundColor: preferences.timePreferences.maxPickupDelay === hours 
                        ? theme.colors.primary 
                        : theme.colors.input,
                      borderColor: preferences.timePreferences.maxPickupDelay === hours 
                        ? theme.colors.primary 
                        : theme.colors.border,
                    }
                  ]}
                  onPress={() => updateTimePreference('maxPickupDelay', hours)}
                >
                  <Text style={[
                    styles.timeButtonText,
                    { 
                      color: preferences.timePreferences.maxPickupDelay === hours 
                        ? '#fff' 
                        : theme.colors.textPrimary 
                    }
                  ]}>
                    {hours}h
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Notification Settings */}
        {renderSection(
          'Notification Settings',
          <View style={styles.settingsContainer}>
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: theme.colors.textPrimary }]}>
                Email Notifications
              </Text>
              <Switch
                value={preferences.notificationSettings.email}
                onValueChange={(value) => updateNotification('email', value)}
                trackColor={{ false: theme.colors.input, true: theme.colors.primary + '40' }}
                thumbColor={preferences.notificationSettings.email ? theme.colors.primary : theme.colors.textSecondary}
              />
            </View>
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: theme.colors.textPrimary }]}>
                Push Notifications
              </Text>
              <Switch
                value={preferences.notificationSettings.push}
                onValueChange={(value) => updateNotification('push', value)}
                trackColor={{ false: theme.colors.input, true: theme.colors.primary + '40' }}
                thumbColor={preferences.notificationSettings.push ? theme.colors.primary : theme.colors.textSecondary}
              />
            </View>
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: theme.colors.textPrimary }]}>
                SMS Notifications
              </Text>
              <Switch
                value={preferences.notificationSettings.sms}
                onValueChange={(value) => updateNotification('sms', value)}
                trackColor={{ false: theme.colors.input, true: theme.colors.primary + '40' }}
                thumbColor={preferences.notificationSettings.sms ? theme.colors.primary : theme.colors.textSecondary}
              />
            </View>
          </View>
        )}

        {/* Algorithm Settings */}
        {renderSection(
          'Algorithm Settings',
          <View style={styles.settingsContainer}>
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: theme.colors.textPrimary }]}>
                Prioritize Distance
              </Text>
              <Switch
                value={preferences.algorithmSettings.prioritizeDistance}
                onValueChange={(value) => updateAlgorithm('prioritizeDistance', value)}
                trackColor={{ false: theme.colors.input, true: theme.colors.primary + '40' }}
                thumbColor={preferences.algorithmSettings.prioritizeDistance ? theme.colors.primary : theme.colors.textSecondary}
              />
            </View>
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: theme.colors.textPrimary }]}>
                Prioritize Urgency
              </Text>
              <Switch
                value={preferences.algorithmSettings.prioritizeUrgency}
                onValueChange={(value) => updateAlgorithm('prioritizeUrgency', value)}
                trackColor={{ false: theme.colors.input, true: theme.colors.primary + '40' }}
                thumbColor={preferences.algorithmSettings.prioritizeUrgency ? theme.colors.primary : theme.colors.textSecondary}
              />
            </View>
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: theme.colors.textPrimary }]}>
                Prioritize Freshness
              </Text>
              <Switch
                value={preferences.algorithmSettings.prioritizeFreshness}
                onValueChange={(value) => updateAlgorithm('prioritizeFreshness', value)}
                trackColor={{ false: theme.colors.input, true: theme.colors.primary + '40' }}
                thumbColor={preferences.algorithmSettings.prioritizeFreshness ? theme.colors.primary : theme.colors.textSecondary}
              />
            </View>
            <View style={styles.settingRow}>
              <Text style={[styles.settingLabel, { color: theme.colors.textPrimary }]}>
                Prioritize Quantity
              </Text>
              <Switch
                value={preferences.algorithmSettings.prioritizeQuantity}
                onValueChange={(value) => updateAlgorithm('prioritizeQuantity', value)}
                trackColor={{ false: theme.colors.input, true: theme.colors.primary + '40' }}
                thumbColor={preferences.algorithmSettings.prioritizeQuantity ? theme.colors.primary : theme.colors.textSecondary}
              />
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
  freshnessChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  freshnessChipText: {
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
  quantityContainer: {
    gap: 16,
  },
  quantityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  quantityButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  timeLabel: {
    fontSize: 16,
    marginBottom: 12,
  },
  timeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  timeButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  settingsContainer: {
    gap: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingLabel: {
    fontSize: 16,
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

export default PreferencesScreen;
