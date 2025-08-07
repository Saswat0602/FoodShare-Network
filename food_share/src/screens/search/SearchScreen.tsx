import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useSearch } from '../../hooks/useSearch';
import { useNavigation } from '@react-navigation/native';
import { SearchFilters, SearchCategory, FoodCategory } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FlashList } from '@shopify/flash-list';

const SearchScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const {
    donationResults,
    suggestions,
    popularSearches,
    savedSearches,
    searchHistory,
    loading,
    error,
    searchDonations,
    getSearchSuggestions,
    clearResults,
  } = useSearch();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeTab, setActiveTab] = useState<'donations' | 'users'>('donations');

  const searchCategories: SearchCategory[] = [
    {
      id: 'fruits',
      name: 'Fruits',
      icon: 'food-apple',
      color: '#4CAF50',
      description: 'Fresh fruits and berries',
    },
    {
      id: 'vegetables',
      name: 'Vegetables',
      icon: 'food-broccoli',
      color: '#8BC34A',
      description: 'Fresh vegetables and greens',
    },
    {
      id: 'dairy',
      name: 'Dairy',
      icon: 'food-variant',
      color: '#FFEB3B',
      description: 'Milk, cheese, and dairy products',
    },
    {
      id: 'bread',
      name: 'Bread',
      icon: 'bread-slice',
      color: '#FF9800',
      description: 'Fresh bread and pastries',
    },
    {
      id: 'canned',
      name: 'Canned Food',
      icon: 'package-variant',
      color: '#795548',
      description: 'Canned and preserved foods',
    },
    {
      id: 'frozen',
      name: 'Frozen Food',
      icon: 'snowflake',
      color: '#2196F3',
      description: 'Frozen meals and ingredients',
    },
    {
      id: 'pantry',
      name: 'Pantry',
      icon: 'food-croissant',
      color: '#9C27B0',
      description: 'Dry goods and staples',
    },
    {
      id: 'beverages',
      name: 'Beverages',
      icon: 'cup-water',
      color: '#00BCD4',
      description: 'Drinks and beverages',
    },
  ];

  const urgencyOptions = [
    { value: 'low', label: 'Low Urgency', color: '#4CAF50' },
    { value: 'medium', label: 'Medium Urgency', color: '#FF9800' },
    { value: 'high', label: 'High Urgency', color: '#F44336' },
  ];

  const sortOptions = [
    { value: 'distance', label: 'Distance', icon: 'map-marker-distance' },
    { value: 'latest', label: 'Latest', icon: 'clock' },
    { value: 'expiring_soon', label: 'Expiring Soon', icon: 'timer-sand' },
    { value: 'rating', label: 'Rating', icon: 'star' },
  ];

  const handleSearch = useCallback(async (query?: string) => {
    const searchTerm = query || searchQuery;
    if (!searchTerm.trim()) return;

    const filters: SearchFilters = {
      query: searchTerm,
      page: 1,
      limit: 20,
      sortBy: 'distance',
      sortOrder: 'asc',
    };

    await searchDonations(filters);
    setShowSuggestions(false);
  }, [searchQuery, searchDonations]);

  const handleCategorySearch = useCallback(async (category: string) => {
    const filters: SearchFilters = {
      category: [category as FoodCategory],
      page: 1,
      limit: 20,
      sortBy: 'latest',
      sortOrder: 'desc',
    };

    await searchDonations(filters);
    setSearchQuery(category);
  }, [searchDonations]);

  const handleSuggestionPress = useCallback((suggestion: any) => {
    const query = suggestion.title || suggestion.display_name || suggestion.organization_name || suggestion.category;
    setSearchQuery(query);
    handleSearch(query);
  }, [handleSearch]);

  const handlePopularSearchPress = useCallback((term: string) => {
    setSearchQuery(term);
    handleSearch(term);
  }, [handleSearch]);

  const handleHistorySearchPress = useCallback((term: string) => {
    setSearchQuery(term);
    handleSearch(term);
  }, [handleSearch]);

  const handleSavedSearchPress = useCallback((savedSearch: any) => {
    setSearchQuery(savedSearch.name);
    // Apply saved search filters
    searchDonations(savedSearch.searchQuery);
  }, [searchDonations]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
    clearResults();
    setShowSuggestions(false);
  }, [clearResults]);

  const renderSearchHeader = () => (
    <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
      <View style={styles.searchContainer}>
        <View style={[styles.searchInputContainer, { backgroundColor: theme.colors.surface }]}>
          <Icon name="magnify" size={20} color={theme.colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.colors.textPrimary }]}
            placeholder="Search donations, users, or claims..."
            placeholderTextColor={theme.colors.textSecondary}
            value={searchQuery}
            onChangeText={(text) => {
              setSearchQuery(text);
              if (text.trim()) {
                getSearchSuggestions(text, activeTab);
                setShowSuggestions(true);
              } else {
                setShowSuggestions(false);
              }
            }}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={clearSearch}>
              <Icon name="close" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.filterButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => navigation.navigate('SearchFilters' as never)}
        >
          <Icon name="filter-variant" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Search Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'donations' && { backgroundColor: theme.colors.primary }
          ]}
          onPress={() => setActiveTab('donations')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'donations' ? '#FFFFFF' : theme.colors.textSecondary }
          ]}>
            Donations
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'users' && { backgroundColor: theme.colors.primary }
          ]}
          onPress={() => setActiveTab('users')}
        >
          <Text style={[
            styles.tabText,
            { color: activeTab === 'users' ? '#FFFFFF' : theme.colors.textSecondary }
          ]}>
            Users
          </Text>
        </TouchableOpacity>
        
      </View>
    </View>
  );

  const renderCategoryItem = ({ item }: { item: SearchCategory }) => (
    <TouchableOpacity
      style={[styles.categoryCard, { backgroundColor: theme.colors.surface }]}
      onPress={() => handleCategorySearch(item.id)}
    >
      <View style={[styles.categoryIcon, { backgroundColor: item.color + '20' }]}>
        <Icon name={item.icon as any} size={24} color={item.color} />
      </View>
      <Text style={[styles.categoryName, { color: theme.colors.textPrimary }]}>
        {item.name}
      </Text>
      <Text style={[styles.categoryDescription, { color: theme.colors.textSecondary }]}>
        {item.description}
      </Text>
    </TouchableOpacity>
  );

  const renderSuggestionItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.suggestionItem, { backgroundColor: theme.colors.surface }]}
      onPress={() => handleSuggestionPress(item)}
    >
      <Icon name="magnify" size={16} color={theme.colors.textSecondary} />
      <Text style={[styles.suggestionText, { color: theme.colors.textPrimary }]}>
        {item.title || item.display_name || item.organization_name || item.category}
      </Text>
    </TouchableOpacity>
  );

  const renderPopularSearchItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={[styles.popularSearchItem, { backgroundColor: theme.colors.surface }]}
      onPress={() => handlePopularSearchPress(item)}
    >
      <Text style={[styles.popularSearchText, { color: theme.colors.textPrimary }]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderHistoryItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={[styles.historyItem, { backgroundColor: theme.colors.surface }]}
      onPress={() => handleHistorySearchPress(item)}
    >
      <Icon name="history" size={16} color={theme.colors.textSecondary} />
      <Text style={[styles.historyText, { color: theme.colors.textPrimary }]}>
        {item}
      </Text>
    </TouchableOpacity>
  );

  const renderSavedSearchItem = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[styles.savedSearchItem, { backgroundColor: theme.colors.surface }]}
      onPress={() => handleSavedSearchPress(item)}
    >
      <Icon name="bookmark" size={16} color={theme.colors.primary} />
      <Text style={[styles.savedSearchText, { color: theme.colors.textPrimary }]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderSearchContent = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.textPrimary }]}>
            Searching...
          </Text>
        </View>
      );
    }

    if (error) {
      return (
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={64} color={theme.colors.error} />
          <Text style={[styles.errorTitle, { color: theme.colors.textPrimary }]}>
            Search Error
          </Text>
          <Text style={[styles.errorSubtitle, { color: theme.colors.textSecondary }]}>
            {error}
          </Text>
        </View>
      );
    }

    if (donationResults && donationResults.data.length > 0) {
      return (
        <View style={styles.resultsContainer}>
          <View style={styles.resultsHeader}>
            <Text style={[styles.resultsTitle, { color: theme.colors.textPrimary }]}>
              {donationResults.pagination.total} results found
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('SearchResults' as never, { results: donationResults } as never)}>
              <Text style={[styles.viewAllText, { color: theme.colors.primary }]}>
                View All
              </Text>
            </TouchableOpacity>
          </View>
          <FlatList
            data={donationResults.data.slice(0, 5)}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.resultItem, { backgroundColor: theme.colors.surface }]}
                onPress={() => navigation.navigate('DonationDetails' as never, { donationId: item.id } as never)}
              >
                <Text style={[styles.resultTitle, { color: theme.colors.textPrimary }]}>
                  {item.title}
                </Text>
                <Text style={[styles.resultSubtitle, { color: theme.colors.textSecondary }]}>
                  {item.category} • {item.quantity} {item.unit}
                </Text>
                {item.distance && (
                  <Text style={[styles.resultDistance, { color: theme.colors.textSecondary }]}>
                    {item.distance.toFixed(1)} km away
                  </Text>
                )}
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
          />
        </View>
      );
    }

    return (
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Search Categories */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Browse Categories
          </Text>
          <FlatList
            data={searchCategories}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContainer}
          />
        </View>

        {/* Popular Searches */}
        {popularSearches.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Popular Searches
            </Text>
            <View style={styles.popularSearchesContainer}>
              {popularSearches.slice(0, 6).map((term, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.popularSearchItem, { backgroundColor: theme.colors.surface }]}
                  onPress={() => handlePopularSearchPress(term)}
                >
                  <Text style={[styles.popularSearchText, { color: theme.colors.textPrimary }]}>
                    {term}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Search History */}
        {searchHistory.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Recent Searches
            </Text>
            {searchHistory.slice(0, 5).map((term, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.historyItem, { backgroundColor: theme.colors.surface }]}
                onPress={() => handleHistorySearchPress(term)}
              >
                <Icon name="history" size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.historyText, { color: theme.colors.textPrimary }]}>
                  {term}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Saved Searches */}
        {savedSearches.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Saved Searches
            </Text>
            {savedSearches.slice(0, 3).map((savedSearch) => (
              <TouchableOpacity
                key={savedSearch.id}
                style={[styles.savedSearchItem, { backgroundColor: theme.colors.surface }]}
                onPress={() => handleSavedSearchPress(savedSearch)}
              >
                <Icon name="bookmark" size={16} color={theme.colors.primary} />
                <Text style={[styles.savedSearchText, { color: theme.colors.textPrimary }]}>
                  {savedSearch.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {renderSearchHeader()}

      {/* Search Suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <View style={[styles.suggestionsContainer, { backgroundColor: theme.colors.surface }]}>
          <FlatList
            data={suggestions}
            renderItem={renderSuggestionItem}
            keyExtractor={(item, index) => index.toString()}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {renderSearchContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  suggestionsContainer: {
    maxHeight: 200,
    marginHorizontal: 20,
    borderRadius: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  suggestionText: {
    fontSize: 14,
    marginLeft: 12,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  categoriesContainer: {
    paddingRight: 20,
  },
  categoryCard: {
    width: 120,
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  categoryDescription: {
    fontSize: 12,
    textAlign: 'center',
  },
  popularSearchesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  popularSearchItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  popularSearchText: {
    fontSize: 14,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  historyText: {
    fontSize: 14,
    marginLeft: 12,
  },
  savedSearchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  savedSearchText: {
    fontSize: 14,
    marginLeft: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  resultItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  resultSubtitle: {
    fontSize: 14,
    marginBottom: 4,
  },
  resultDistance: {
    fontSize: 12,
  },
});

export default SearchScreen; 