import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Dimensions,
  StyleSheet,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { DonationFilters } from '../../types/donations';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface FilterOption {
  value: string;
  label: string;
  icon?: string;
}

interface DonationFilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: DonationFilters) => void;
  initialFilters?: DonationFilters;
}

const CATEGORIES: FilterOption[] = [
  { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables', icon: 'food-apple' },
  { value: 'DAIRY_PRODUCTS', label: 'Dairy Products', icon: 'cow' },
  { value: 'BAKERY_ITEMS', label: 'Bakery Items', icon: 'bread-slice' },
  { value: 'MEAT_SEAFOOD', label: 'Meat & Seafood', icon: 'fish' },
  { value: 'PREPARED_MEALS', label: 'Prepared Meals', icon: 'food' },
  { value: 'PACKAGED_FOODS', label: 'Packaged Foods', icon: 'package-variant' },
  { value: 'BEVERAGES', label: 'Beverages', icon: 'cup' },
  { value: 'FROZEN_FOODS', label: 'Frozen Foods', icon: 'snowflake' },
  { value: 'GRAINS_CEREALS', label: 'Grains & Cereals', icon: 'wheat' },
  { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices', icon: 'shaker-outline' },
  { value: 'OTHER', label: 'Other', icon: 'dots-horizontal' },
];

const URGENCY_LEVELS: FilterOption[] = [
  { value: 'LOW', label: 'Low', icon: 'clock-outline' },
  { value: 'MEDIUM', label: 'Medium', icon: 'clock-alert-outline' },
  { value: 'HIGH', label: 'High', icon: 'clock-fast' },
  { value: 'CRITICAL', label: 'Critical', icon: 'alert-circle' },
];

const EXPIRY_STATUS_OPTIONS: FilterOption[] = [
  { value: 'not_expired', label: 'Not Expired', icon: 'check-circle' },
  { value: 'expiring_soon', label: 'Expiring Soon', icon: 'clock-alert' },
  { value: 'expired', label: 'Expired', icon: 'close-circle' },
];

const TARGET_RECIPIENTS: FilterOption[] = [
  { value: 'individuals', label: 'Individuals', icon: 'account' },
  { value: 'charities', label: 'Charities', icon: 'heart' },
  { value: 'ngos', label: 'NGOs', icon: 'handshake' },
  { value: 'social_workers', label: 'Social Workers', icon: 'account-group' },
];

const DIETARY_OPTIONS: FilterOption[] = [
  { value: 'vegan', label: 'Vegan', icon: 'leaf' },
  { value: 'vegetarian', label: 'Vegetarian', icon: 'carrot' },
  { value: 'organic', label: 'Organic', icon: 'sprout' },
  { value: 'gluten-free', label: 'Gluten-Free', icon: 'wheat-off' },
  { value: 'dairy-free', label: 'Dairy-Free', icon: 'cow-off' },
  { value: 'pesticide-free', label: 'Pesticide-Free', icon: 'spray' },
  { value: 'homemade', label: 'Homemade', icon: 'home' },
];

const SORT_OPTIONS: FilterOption[] = [
  { value: 'publishedAt', label: 'Recently Published', icon: 'clock-outline' },
  { value: 'createdAt', label: 'Recently Created', icon: 'plus-circle' },
  { value: 'expiryDate', label: 'Expiry Date', icon: 'calendar-clock' },
  { value: 'urgency', label: 'Urgency Level', icon: 'alert-circle' },
  { value: 'distance', label: 'Distance', icon: 'map-marker-distance' },
];

const DonationFilterModal: React.FC<DonationFilterModalProps> = ({
  visible,
  onClose,
  onApplyFilters,
  initialFilters = {},
}) => {
  const { theme } = useTheme();
  const [filters, setFilters] = useState<DonationFilters>(initialFilters);
  const [activeSection, setActiveSection] = useState<string>('basic');

  useEffect(() => {
    if (visible) {
      setFilters(initialFilters);
    }
  }, [visible, initialFilters]);

  const handleFilterChange = (key: keyof DonationFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleArrayFilterChange = (key: keyof DonationFilters, value: string) => {
    setFilters(prev => {
      const currentArray = (prev[key] as string[]) || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      
      return {
        ...prev,
        [key]: newArray.length > 0 ? newArray : undefined,
      };
    });
  };

  const handleApplyFilters = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleResetFilters = () => {
    setFilters({});
  };

  const renderFilterSection = (title: string, sectionKey: string) => (
    <TouchableOpacity
      style={[
        styles.sectionHeader,
        { borderBottomColor: theme.colors.border },
        activeSection === sectionKey && { backgroundColor: theme.colors.primary + '10' },
      ]}
      onPress={() => setActiveSection(activeSection === sectionKey ? '' : sectionKey)}
    >
      <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
        {title}
      </Text>
      <MaterialCommunityIcons
        name={activeSection === sectionKey ? 'chevron-up' : 'chevron-down'}
        size={20}
        color={theme.colors.textSecondary}
      />
    </TouchableOpacity>
  );

  const renderMultiSelectOptions = (options: FilterOption[], selectedValues: string[] = []) => (
    <View style={styles.optionsContainer}>
      {options.map(option => {
        const isSelected = selectedValues.includes(option.value);
        return (
          <TouchableOpacity
            key={option.value}
            style={[
              styles.optionItem,
              { borderColor: theme.colors.border },
              isSelected && { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary },
            ]}
            onPress={() => handleArrayFilterChange('category', option.value)}
          >
            {option.icon && (
              <MaterialCommunityIcons
                name={option.icon}
                size={16}
                color={isSelected ? theme.colors.primary : theme.colors.textSecondary}
                style={styles.optionIcon}
              />
            )}
            <Text
              style={[
                styles.optionText,
                { color: isSelected ? theme.colors.primary : theme.colors.textPrimary },
              ]}
            >
              {option.label}
            </Text>
            {isSelected && (
              <MaterialCommunityIcons
                name="check"
                size={16}
                color={theme.colors.primary}
              />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  const renderBasicFilters = () => (
    <View style={styles.sectionContent}>
      {/* Search */}
      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: theme.colors.textSecondary }]}>
          Search
        </Text>
        <View style={[styles.searchInput, { borderColor: theme.colors.border }]}>
          <MaterialCommunityIcons name="magnify" size={20} color={theme.colors.textSecondary} />
          <TextInput
            style={[styles.textInput, { color: theme.colors.textPrimary }]}
            placeholder="Search donations..."
            placeholderTextColor={theme.colors.textHint}
            value={filters.search || ''}
            onChangeText={(text) => handleFilterChange('search', text || undefined)}
          />
        </View>
      </View>

      {/* Categories */}
      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
          Categories
        </Text>
        {renderMultiSelectOptions(CATEGORIES, Array.isArray(filters.category) ? filters.category : [])}
      </View>

      {/* Urgency */}
      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
          Urgency Level
        </Text>
        {renderMultiSelectOptions(URGENCY_LEVELS, Array.isArray(filters.urgency) ? filters.urgency : [])}
      </View>

      {/* Free/Paid */}
      <View style={styles.switchContainer}>
        <View style={styles.switchLabel}>
          <MaterialCommunityIcons name="currency-usd" size={20} color={theme.colors.textSecondary} />
          <Text style={[styles.switchText, { color: theme.colors.textPrimary }]}>
            Free donations only
          </Text>
        </View>
        <Switch
          value={filters.isFree || false}
          onValueChange={(value) => handleFilterChange('isFree', value || undefined)}
          trackColor={{ false: theme.colors.border, true: theme.colors.primary + '40' }}
          thumbColor={filters.isFree ? theme.colors.primary : theme.colors.textHint}
        />
      </View>
    </View>
  );

  const renderAdvancedFilters = () => (
    <View style={styles.sectionContent}>
      {/* Expiry Status */}
      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
          Expiry Status
        </Text>
        <View style={styles.radioContainer}>
          {EXPIRY_STATUS_OPTIONS.map(option => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.radioOption,
                { borderColor: theme.colors.border },
                filters.expiryStatus === option.value && { borderColor: theme.colors.primary },
              ]}
              onPress={() => handleFilterChange('expiryStatus', option.value as any)}
            >
              <View style={[
                styles.radioCircle,
                { borderColor: theme.colors.border },
                filters.expiryStatus === option.value && { borderColor: theme.colors.primary },
              ]}>
                {filters.expiryStatus === option.value && (
                  <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} />
                )}
              </View>
              {option.icon && (
                <MaterialCommunityIcons
                  name={option.icon}
                  size={16}
                  color={filters.expiryStatus === option.value ? theme.colors.primary : theme.colors.textSecondary}
                  style={styles.radioIcon}
                />
              )}
              <Text
                style={[
                  styles.radioText,
                  { color: filters.expiryStatus === option.value ? theme.colors.primary : theme.colors.textPrimary },
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Target Recipients */}
      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
          Target Recipients
        </Text>
        {renderMultiSelectOptions(TARGET_RECIPIENTS, filters.targetRecipients || [])}
      </View>

      {/* Dietary Info */}
      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
          Dietary Information
        </Text>
        {renderMultiSelectOptions(DIETARY_OPTIONS, filters.dietaryInfo || [])}
      </View>
    </View>
  );

  const renderSortingOptions = () => (
    <View style={styles.sectionContent}>
      <View style={styles.filterGroup}>
        <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
          Sort By
        </Text>
        <View style={styles.radioContainer}>
          {SORT_OPTIONS.map(option => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.radioOption,
                { borderColor: theme.colors.border },
                filters.sortBy === option.value && { borderColor: theme.colors.primary },
              ]}
              onPress={() => handleFilterChange('sortBy', option.value as any)}
            >
              <View style={[
                styles.radioCircle,
                { borderColor: theme.colors.border },
                filters.sortBy === option.value && { borderColor: theme.colors.primary },
              ]}>
                {filters.sortBy === option.value && (
                  <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} />
                )}
              </View>
              {option.icon && (
                <MaterialCommunityIcons
                  name={option.icon}
                  size={16}
                  color={filters.sortBy === option.value ? theme.colors.primary : theme.colors.textSecondary}
                  style={styles.radioIcon}
                />
              )}
              <Text
                style={[
                  styles.radioText,
                  { color: filters.sortBy === option.value ? theme.colors.primary : theme.colors.textPrimary },
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Sort Order */}
      <View style={styles.switchContainer}>
        <View style={styles.switchLabel}>
          <MaterialCommunityIcons name="sort-ascending" size={20} color={theme.colors.textSecondary} />
          <Text style={[styles.switchText, { color: theme.colors.textPrimary }]}>
            Ascending order
          </Text>
        </View>
        <Switch
          value={filters.sortOrder === 'asc'}
          onValueChange={(value) => handleFilterChange('sortOrder', value ? 'asc' : 'desc')}
          trackColor={{ false: theme.colors.border, true: theme.colors.primary + '40' }}
          thumbColor={filters.sortOrder === 'asc' ? theme.colors.primary : theme.colors.textHint}
        />
      </View>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="formSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton}>
            <MaterialCommunityIcons name="close" size={24} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Filter Donations
          </Text>
          <TouchableOpacity onPress={handleResetFilters} style={styles.headerButton}>
            <Text style={[styles.resetText, { color: theme.colors.primary }]}>Reset</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {renderFilterSection('Basic Filters', 'basic')}
          {activeSection === 'basic' && renderBasicFilters()}

          {renderFilterSection('Advanced Filters', 'advanced')}
          {activeSection === 'advanced' && renderAdvancedFilters()}

          {renderFilterSection('Sorting Options', 'sorting')}
          {activeSection === 'sorting' && renderSortingOptions()}
        </ScrollView>

        {/* Footer */}
        <View style={[styles.footer, { borderTopColor: theme.colors.border }]}>
          <TouchableOpacity
            style={[styles.applyButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleApplyFilters}
          >
            <Text style={[styles.applyButtonText, { color: theme.colors.onPrimary }]}>
              Apply Filters
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: 20,
    marginVertical: 60,
    borderRadius: 16,
    maxHeight: SCREEN_WIDTH * 1.2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  headerButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  resetText: {
    fontSize: 16,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionContent: {
    paddingVertical: 16,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  textInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  filterGroup: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 20,
    marginBottom: 8,
  },
  optionIcon: {
    marginRight: 6,
  },
  optionText: {
    fontSize: 14,
    marginRight: 6,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  switchLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  switchText: {
    fontSize: 16,
    marginLeft: 8,
  },
  radioContainer: {
    gap: 8,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  radioIcon: {
    marginRight: 8,
  },
  radioText: {
    fontSize: 16,
    flex: 1,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  applyButton: {
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DonationFilterModal;
