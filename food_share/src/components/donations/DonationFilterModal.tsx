import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  Dimensions,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Animated,
} from 'react-native';
import Modal from 'react-native-modal';
import { useTheme } from '../../contexts/ThemeContext';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { DonationFilters } from '../../types/donations';
import { FILTER_OPTIONS } from './donationFilterData';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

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



const FilterChip = React.memo<{
  option: FilterOption;
  isSelected: boolean;
  onPress: () => void;
  theme: any;
}>(({ option, isSelected, onPress, theme }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.optionChip,
          { 
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.background,
          },
          isSelected && { 
            backgroundColor: theme.colors.primary + '15',
            borderColor: theme.colors.primary,
          },
        ]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
    {option.icon && (
      <View style={[
        styles.chipIconContainer,
        isSelected && { backgroundColor: theme.colors.primary + '20' }
      ]}>
        <MaterialCommunityIcons
          name={option.icon}
          size={16}
          color={isSelected ? theme.colors.primary : theme.colors.textSecondary}
        />
      </View>
    )}
    <Text
      style={[
        styles.optionText,
        { color: isSelected ? theme.colors.primary : theme.colors.textPrimary },
        isSelected && { fontWeight: '600' }
      ]}
      numberOfLines={1}
    >
      {option.label}
    </Text>
    {isSelected && (
      <View style={[styles.checkContainer, { backgroundColor: theme.colors.primary }]}>
        <MaterialCommunityIcons name="check" size={10} color={theme.colors.onPrimary} />
      </View>
    )}
      </TouchableOpacity>
    </Animated.View>
  );
});

const RadioOption = React.memo<{
  option: FilterOption;
  isSelected: boolean;
  onPress: () => void;
  theme: any;
}>(({ option, isSelected, onPress, theme }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.98,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
    onPress();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.radioCard,
          { 
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.background,
          },
          isSelected && { 
            borderColor: theme.colors.primary,
            backgroundColor: theme.colors.primary + '08',
          },
        ]}
        onPress={handlePress}
        activeOpacity={0.7}
      >
    <View style={[
      styles.radioCircle,
      { borderColor: isSelected ? theme.colors.primary : theme.colors.border },
    ]}>
      {isSelected && (
        <View style={[styles.radioInner, { backgroundColor: theme.colors.primary }]} />
      )}
    </View>
    {option.icon && (
      <MaterialCommunityIcons
        name={option.icon}
        size={18}
        color={isSelected ? theme.colors.primary : theme.colors.textSecondary}
        style={styles.radioIcon}
      />
    )}
    <Text
      style={[
        styles.radioText,
        { color: isSelected ? theme.colors.primary : theme.colors.textPrimary },
        isSelected && { fontWeight: '600' }
      ]}
    >
      {option.label}
    </Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

const FilterSection = React.memo<{
  title: string;
  subtitle?: string;
  sectionKey: string;
  isActive: boolean;
  onPress: () => void;
  theme: any;
}>(({ title, subtitle, sectionKey, isActive, onPress, theme }) => (
  <TouchableOpacity
    style={[
      styles.sectionHeader,
      { backgroundColor: theme.colors.background },
      isActive && { 
        backgroundColor: theme.colors.primary + '08',
        borderLeftWidth: 4,
        borderLeftColor: theme.colors.primary,
      },
    ]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <View style={styles.sectionTitleContainer}>
      <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
        {title}
      </Text>
      {subtitle && (
        <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
          {subtitle}
        </Text>
      )}
    </View>
    <View style={[
      styles.chevronContainer,
      isActive && { backgroundColor: theme.colors.primary + '15' }
    ]}>
      <MaterialCommunityIcons
        name={isActive ? 'chevron-up' : 'chevron-down'}
        size={20}
        color={isActive ? theme.colors.primary : theme.colors.textSecondary}
      />
    </View>
  </TouchableOpacity>
));

const ToggleFilter = React.memo<{
  icon: string;
  title: string;
  description: string;
  value: boolean;
  onToggle: (value: boolean) => void;
  theme: any;
}>(({ icon, title, description, value, onToggle, theme }) => (
  <View style={[styles.filterCard, styles.toggleCard]}>
    <View style={styles.toggleContent}>
      <View style={[styles.toggleIconContainer, { backgroundColor: theme.colors.primary + '10' }]}>
        <MaterialCommunityIcons name={icon} size={22} color={theme.colors.primary} />
      </View>
      <View style={styles.toggleTextContainer}>
        <Text style={[styles.toggleTitle, { color: theme.colors.textPrimary }]}>
          {title}
        </Text>
        <Text style={[styles.toggleDescription, { color: theme.colors.textSecondary }]}>
          {description}
        </Text>
      </View>
    </View>
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: theme.colors.border, true: theme.colors.primary + '40' }}
      thumbColor={value ? theme.colors.primary : theme.colors.textHint}
      ios_backgroundColor={theme.colors.border}
    />
  </View>
));

const SearchInput = React.memo<{
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
  theme: any;
}>(({ value, onChangeText, onClear, theme }) => (
  <View style={styles.filterCard}>
    <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
      Search Donations
    </Text>
    <View style={[
      styles.searchInputContainer, 
      { 
        borderColor: value ? theme.colors.primary : theme.colors.border,
        backgroundColor: theme.colors.background,
      }
    ]}>
      <MaterialCommunityIcons name="magnify" size={18} color={theme.colors.textSecondary} />
      <TextInput
        style={[styles.textInput, { color: theme.colors.textPrimary }]}
        placeholder="Type to search donations..."
        placeholderTextColor={theme.colors.textHint}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={onClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <MaterialCommunityIcons name="close-circle" size={18} color={theme.colors.textSecondary} />
        </TouchableOpacity>
      )}
    </View>
  </View>
));

const MultiSelectGrid = React.memo<{
  options: readonly FilterOption[];
  selectedValues: string[];
  onToggle: (value: string) => void;
  title: string;
  theme: any;
}>(({ options, selectedValues, onToggle, title, theme }) => (
  <View style={styles.filterCard}>
    <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
      {title}
    </Text>
    <View style={styles.optionsGrid}>
      {options.map(option => (
        <FilterChip
          key={option.value}
          option={option}
          isSelected={selectedValues.includes(option.value)}
          onPress={() => onToggle(option.value)}
          theme={theme}
        />
      ))}
    </View>
  </View>
));

const RadioGroup = React.memo<{
  options: readonly FilterOption[];
  selectedValue?: string;
  onSelect: (value: string) => void;
  title: string;
  theme: any;
}>(({ options, selectedValue, onSelect, title, theme }) => (
  <View style={styles.filterCard}>
    <Text style={[styles.filterLabel, { color: theme.colors.textSecondary }]}>
      {title}
    </Text>
    <View style={styles.radioGrid}>
      {options.map(option => (
        <RadioOption
          key={option.value}
          option={option}
          isSelected={selectedValue === option.value}
          onPress={() => onSelect(option.value)}
          theme={theme}
        />
      ))}
    </View>
  </View>
));

const DonationFilterModal: React.FC<DonationFilterModalProps> = ({
  visible,
  onClose,
  onApplyFilters,
  initialFilters = {},
}) => {
  const { theme } = useTheme();
  const [filters, setFilters] = useState<DonationFilters>(initialFilters);
  const [activeSection, setActiveSection] = useState<string>('basic');

  // Memoized filter count calculation
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search) count++;
    if (filters.category?.length) count += filters.category.length;
    if (filters.urgency?.length) count += filters.urgency.length;
    if (filters.isFree !== undefined) count++;
    if (filters.expiryStatus) count++;
    if (filters.targetRecipients?.length) count += filters.targetRecipients.length;
    if (filters.dietaryInfo?.length) count += filters.dietaryInfo.length;
    // Don't count default sortBy values as active filters
    if (filters.sortBy && filters.sortBy !== 'publishedAt') count++;
    // Don't count default sortOrder values as active filters
    if (filters.sortOrder && filters.sortOrder !== 'desc') count++;
    // Don't count limit as a filter
    if (filters.limit) count = count; // Keep count as is, don't add limit
    return count;
  }, [filters]);

  // Memoized arrays to prevent re-renders
  const categoryArray = useMemo(() => Array.isArray(filters.category) ? filters.category : [], [filters.category]);
  const urgencyArray = useMemo(() => Array.isArray(filters.urgency) ? filters.urgency : [], [filters.urgency]);
  const targetRecipientsArray = useMemo(() => filters.targetRecipients || [], [filters.targetRecipients]);
  const dietaryInfoArray = useMemo(() => filters.dietaryInfo || [], [filters.dietaryInfo]);

  useEffect(() => {
    if (visible) {
      setFilters(initialFilters);
      setActiveSection('basic');
    }
  }, [visible, initialFilters]);

  // Optimized handlers with useCallback
  const handleFilterChange = useCallback((key: keyof DonationFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const handleArrayFilterToggle = useCallback((key: keyof DonationFilters, value: string) => {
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
  }, []);

  const handleApplyFilters = useCallback(() => {
    onApplyFilters(filters);
    onClose();
  }, [filters, onApplyFilters, onClose]);

  const handleResetFilters = useCallback(() => {
    setFilters({});
  }, []);

  const toggleSection = useCallback((section: string) => {
    setActiveSection(prev => prev === section ? '' : section);
  }, []);

  const handleSearchChange = useCallback((text: string) => {
    handleFilterChange('search', text || undefined);
  }, [handleFilterChange]);

  const handleSearchClear = useCallback(() => {
    handleFilterChange('search', undefined);
  }, [handleFilterChange]);

  // Memoized content renderers
  const basicFilters = useMemo(() => (
    <View style={styles.sectionContent}>
      <SearchInput
        value={filters.search || ''}
        onChangeText={handleSearchChange}
        onClear={handleSearchClear}
        theme={theme}
      />
      
      <MultiSelectGrid
        options={FILTER_OPTIONS.CATEGORIES}
        selectedValues={categoryArray}
        onToggle={(value) => handleArrayFilterToggle('category', value)}
        title="Food Categories"
        theme={theme}
      />

      <MultiSelectGrid
        options={FILTER_OPTIONS.URGENCY_LEVELS}
        selectedValues={urgencyArray}
        onToggle={(value) => handleArrayFilterToggle('urgency', value)}
        title="Urgency Level"
        theme={theme}
      />

      <ToggleFilter
        icon="gift"
        title="Free Donations Only"
        description="Show only donations offered for free"
        value={filters.isFree || false}
        onToggle={(value) => handleFilterChange('isFree', value || undefined)}
        theme={theme}
      />
    </View>
  ), [filters.search, categoryArray, urgencyArray, filters.isFree, handleSearchChange, handleSearchClear, handleArrayFilterToggle, handleFilterChange, theme]);

  const advancedFilters = useMemo(() => (
    <View style={styles.sectionContent}>
      <RadioGroup
        options={FILTER_OPTIONS.EXPIRY_STATUS_OPTIONS}
        selectedValue={filters.expiryStatus}
        onSelect={(value) => handleFilterChange('expiryStatus', value)}
        title="Expiry Status"
        theme={theme}
      />

      <MultiSelectGrid
        options={FILTER_OPTIONS.TARGET_RECIPIENTS}
        selectedValues={targetRecipientsArray}
        onToggle={(value) => handleArrayFilterToggle('targetRecipients', value)}
        title="Target Recipients"
        theme={theme}
      />

      <MultiSelectGrid
        options={FILTER_OPTIONS.DIETARY_OPTIONS}
        selectedValues={dietaryInfoArray}
        onToggle={(value) => handleArrayFilterToggle('dietaryInfo', value)}
        title="Dietary Information"
        theme={theme}
      />
    </View>
  ), [filters.expiryStatus, targetRecipientsArray, dietaryInfoArray, handleFilterChange, handleArrayFilterToggle, theme]);

  const sortingOptions = useMemo(() => (
    <View style={styles.sectionContent}>
      <RadioGroup
        options={FILTER_OPTIONS.SORT_OPTIONS}
        selectedValue={filters.sortBy}
        onSelect={(value) => handleFilterChange('sortBy', value)}
        title="Sort By"
        theme={theme}
      />

      <ToggleFilter
        icon={filters.sortOrder === 'asc' ? 'sort-ascending' : 'sort-descending'}
        title="Ascending Order"
        description="Sort from lowest to highest"
        value={filters.sortOrder === 'asc'}
        onToggle={(value) => handleFilterChange('sortOrder', value ? 'asc' : 'desc')}
        theme={theme}
      />
    </View>
  ), [filters.sortBy, filters.sortOrder, handleFilterChange, theme]);

  if (!visible) return null;

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onSwipeComplete={onClose}
      swipeDirection="down"
      style={styles.modal}
      backdropOpacity={0.4}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationInTiming={50}
      animationOutTiming={50}
      backdropTransitionInTiming={50}
      backdropTransitionOutTiming={50}
      useNativeDriver={false}
    >
      <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
        <StatusBar barStyle="light-content" />
        
        {/* Handle Bar */}
        <View style={styles.handleBar}>
          <View style={[styles.handle, { backgroundColor: theme.colors.textHint }]} />
        </View>

        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.colors.border }]}>
          <TouchableOpacity onPress={onClose} style={styles.headerButton} activeOpacity={0.7}>
            <MaterialCommunityIcons name="close" size={22} color={theme.colors.textSecondary} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
              Filter Donations
            </Text>
            {activeFilterCount > 0 && (
              <View style={[styles.filterBadge, { backgroundColor: theme.colors.primary }]}>
                <Text style={[styles.filterBadgeText, { color: theme.colors.onPrimary }]}>
                  {activeFilterCount}
                </Text>
              </View>
            )}
          </View>
          <TouchableOpacity onPress={handleResetFilters} style={styles.headerButton} activeOpacity={0.7}>
            <Text style={[styles.resetText, { color: theme.colors.primary }]}>Reset</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <ScrollView 
          style={styles.scrollContent} 
          showsVerticalScrollIndicator={false}
          removeClippedSubviews
        >
          <FilterSection
            title="Basic Filters"
            subtitle="Essential search options"
            sectionKey="basic"
            isActive={activeSection === 'basic'}
            onPress={() => toggleSection('basic')}
            theme={theme}
          />
          {activeSection === 'basic' && basicFilters}

          <FilterSection
            title="Advanced Filters"
            subtitle="Detailed filtering options"
            sectionKey="advanced"
            isActive={activeSection === 'advanced'}
            onPress={() => toggleSection('advanced')}
            theme={theme}
          />
          {activeSection === 'advanced' && advancedFilters}

          <FilterSection
            title="Sorting Options"
            subtitle="Organize your results"
            sectionKey="sorting"
            isActive={activeSection === 'sorting'}
            onPress={() => toggleSection('sorting')}
            theme={theme}
          />
          {activeSection === 'sorting' && sortingOptions}

          <View style={styles.bottomSpacing} />
        </ScrollView>

        {/* Footer */}
        <SafeAreaView style={[styles.footer, { borderTopColor: theme.colors.border }]}>
          <TouchableOpacity
            style={[styles.applyButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleApplyFilters}
            activeOpacity={0.9}
          >
            <MaterialCommunityIcons name="check" size={18} color={theme.colors.onPrimary} />
            <Text style={[styles.applyButtonText, { color: theme.colors.onPrimary }]}>
              Apply Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            </Text>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modal: {
    justifyContent: 'flex-end',
    margin: 0,
  },
  modalContent: {
    maxHeight: SCREEN_HEIGHT * 0.95,
    minHeight: SCREEN_HEIGHT * 0.7,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  applyButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  handleBar: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    opacity: 0.3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerButton: {
    padding: 6,
    borderRadius: 6,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  filterBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  resetText: {
    fontSize: 15,
    fontWeight: '600',
  },
  scrollContent: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    marginHorizontal: 4,
    marginVertical: 2,
    borderRadius: 10,
  },
  sectionTitleContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  sectionSubtitle: {
    fontSize: 13,
    marginTop: 1,
    opacity: 0.8,
  },
  chevronContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  filterCard: {
    marginBottom: 20,
    padding: 14,
    borderRadius: 12,
  },
  filterLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1.5,
    borderRadius: 20,
    minHeight: 36,
    gap: 6,
  },
  chipIconContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    fontSize: 13,
    fontWeight: '500',
    flexShrink: 1,
  },
  checkContainer: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  toggleIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTextContainer: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  toggleDescription: {
    fontSize: 13,
    marginTop: 1,
    opacity: 0.7,
  },
  radioGrid: {
    gap: 8,
  },
  radioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderRadius: 10,
    gap: 10,
  },
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  radioIcon: {
    marginRight: 2,
  },
  radioText: {
    fontSize: 14,
    flex: 1,
    fontWeight: '500',
  },
  bottomSpacing: {
    height: 16,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: 1,
  },
  applyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default DonationFilterModal;