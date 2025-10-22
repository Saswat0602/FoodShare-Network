import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, ScrollView, Switch } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { MatchingFilters } from '../../types/matching';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: MatchingFilters;
  onApply: (filters: MatchingFilters) => void;
}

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

const URGENCY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const DIETARY_OPTIONS = [
  'vegetarian',
  'vegan',
  'gluten-free',
  'dairy-free',
  'nut-free',
  'organic',
  'local'
];

const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  filters,
  onApply
}) => {
  const { theme } = useTheme();
  const [localFilters, setLocalFilters] = useState<MatchingFilters>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleApply = () => {
    onApply(localFilters);
  };

  const toggleCategory = (category: string) => {
    setLocalFilters(prev => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter(c => c !== category)
        : [...prev.categories, category]
    }));
  };

  const toggleUrgency = (urgency: string) => {
    setLocalFilters(prev => ({
      ...prev,
      urgency: prev.urgency.includes(urgency)
        ? prev.urgency.filter(u => u !== urgency)
        : [...prev.urgency, urgency]
    }));
  };

  const toggleDietary = (dietary: string) => {
    setLocalFilters(prev => ({
      ...prev,
      dietary: prev.dietary.includes(dietary)
        ? prev.dietary.filter(d => d !== dietary)
        : [...prev.dietary, dietary]
    }));
  };

  const updateMaxDistance = (distance: number) => {
    setLocalFilters(prev => ({
      ...prev,
      maxDistance: distance
    }));
  };

  const toggleBooleanFilter = (key: 'requiresRefrigeration' | 'requiresTransport', value: boolean) => {
    setLocalFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const resetFilters = () => {
    setLocalFilters({
      categories: [],
      maxDistance: 10,
      urgency: [],
      dietary: []
    });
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

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
          <TouchableOpacity onPress={onClose}>
            <Text style={[styles.cancelButton, { color: theme.colors.textSecondary }]}>
              Cancel
            </Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
            Filters
          </Text>
          <TouchableOpacity onPress={handleApply}>
            <Text style={[styles.applyButton, { color: theme.colors.primary }]}>
              Apply
            </Text>
          </TouchableOpacity>
        </View>
        
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Categories */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Food Categories
            </Text>
            <View style={styles.chipContainer}>
              {FOOD_CATEGORIES.map(category => 
                renderChip(
                  category,
                  localFilters.categories.includes(category),
                  () => toggleCategory(category)
                )
              )}
            </View>
          </View>

          {/* Urgency */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Urgency Level
            </Text>
            <View style={styles.chipContainer}>
              {URGENCY_LEVELS.map(urgency => 
                renderChip(
                  urgency,
                  localFilters.urgency.includes(urgency),
                  () => toggleUrgency(urgency)
                )
              )}
            </View>
          </View>

          {/* Dietary */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Dietary Preferences
            </Text>
            <View style={styles.chipContainer}>
              {DIETARY_OPTIONS.map(dietary => 
                renderChip(
                  dietary,
                  localFilters.dietary.includes(dietary),
                  () => toggleDietary(dietary)
                )
              )}
            </View>
          </View>

          {/* Distance */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Maximum Distance: {localFilters.maxDistance} km
            </Text>
            <View style={styles.sliderContainer}>
              {[5, 10, 25, 50, 100].map(distance => (
                <TouchableOpacity
                  key={distance}
                  style={[
                    styles.distanceButton,
                    {
                      backgroundColor: localFilters.maxDistance === distance 
                        ? theme.colors.primary 
                        : theme.colors.input,
                      borderColor: localFilters.maxDistance === distance 
                        ? theme.colors.primary 
                        : theme.colors.border,
                    }
                  ]}
                  onPress={() => updateMaxDistance(distance)}
                >
                  <Text style={[
                    styles.distanceButtonText,
                    { 
                      color: localFilters.maxDistance === distance 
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

          {/* Additional Filters */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Additional Filters
            </Text>
            
            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: theme.colors.textPrimary }]}>
                Requires Refrigeration
              </Text>
              <Switch
                value={localFilters.requiresRefrigeration || false}
                onValueChange={(value) => toggleBooleanFilter('requiresRefrigeration', value)}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary + '40' }}
                thumbColor={localFilters.requiresRefrigeration ? theme.colors.primary : theme.colors.textSecondary}
              />
            </View>

            <View style={styles.switchRow}>
              <Text style={[styles.switchLabel, { color: theme.colors.textPrimary }]}>
                Requires Transport
              </Text>
              <Switch
                value={localFilters.requiresTransport || false}
                onValueChange={(value) => toggleBooleanFilter('requiresTransport', value)}
                trackColor={{ false: theme.colors.border, true: theme.colors.primary + '40' }}
                thumbColor={localFilters.requiresTransport ? theme.colors.primary : theme.colors.textSecondary}
              />
            </View>
          </View>

          {/* Reset Button */}
          <TouchableOpacity
            style={[styles.resetButton, { backgroundColor: theme.colors.error + '20' }]}
            onPress={resetFilters}
          >
            <MaterialCommunityIcons name="refresh" size={20} color={theme.colors.error} />
            <Text style={[styles.resetButtonText, { color: theme.colors.error }]}>
              Reset All Filters
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  cancelButton: {
    fontSize: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  applyButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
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
  sliderContainer: {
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
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  switchLabel: {
    fontSize: 16,
    flex: 1,
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 16,
    gap: 8,
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FilterModal;