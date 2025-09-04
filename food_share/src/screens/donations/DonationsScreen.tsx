import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { View, Text, RefreshControl, ActivityIndicator, Dimensions, Animated, TouchableOpacity, StatusBar, TextInput, ScrollView } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonationsInfinite } from '../../hooks/useDonationsInfinite';
import { useDonations } from '../../hooks/useDonations';
import DonationItem from '../../components/donations/DonationItem';
import Card from '../../components/common/Card';
import Header from '../../components/common/Header';
import DonationFilterModal from '../../components/donations/DonationFilterModal';
import { FlashList } from '@shopify/flash-list';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Donation, DonationFilters } from '../../types/donations';
import DonationsScreenStyles from './DonationsScreenStyles';
import { useNavigation } from '@react-navigation/native';
import { FILTER_OPTIONS } from '../../components/donations/donationFilterData';

const Tab = createMaterialTopTabNavigator();

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_WIDTH = SCREEN_WIDTH / 2; // 2 tabs

// My Donations Tab Component
const MyDonationsTab: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { myDonations, loading, error, getMyDonations } = useDonations();
  const [refreshing, setRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        console.log('MyDonationsTab: Loading initial data');
        await getMyDonations();
      } catch (err) {
        console.error('MyDonationsTab: Error loading initial data:', err);
      } finally {
        setInitialLoad(false);
      }
    };

    if (initialLoad) {
      loadData();
    }
  }, [initialLoad, getMyDonations]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await getMyDonations();
    setRefreshing(false);
  }, [getMyDonations]);

  const renderEmptyComponent = () => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Card elevation={2} style={DonationsScreenStyles.emptyContainer}>
        <MaterialCommunityIcons 
          name="gift-outline" 
          size={64} 
          color={theme.colors.textHint} 
          style={DonationsScreenStyles.emptyIcon}
        />
        {loading || initialLoad ? (
          <View style={DonationsScreenStyles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[DonationsScreenStyles.loadingText, { color: theme.colors.textSecondary }]}>
              Loading your donations...
            </Text>
          </View>
        ) : error ? (
          <View style={DonationsScreenStyles.errorContainer}>
            <Text style={[DonationsScreenStyles.errorText, { color: theme.colors.error }]}>
              {error}
            </Text>
            <Text 
              style={[DonationsScreenStyles.retryButton, { color: theme.colors.primary }]}
              onPress={handleRefresh}
            >
              Try Again
            </Text>
          </View>
        ) : (
          <View style={{ alignItems: 'center' }}>
            <Text style={[DonationsScreenStyles.emptyTitle, { color: theme.colors.textSecondary }]}>
              No donations yet
            </Text>
            <Text style={[DonationsScreenStyles.emptySubtitle, { color: theme.colors.textHint }]}>
              Start sharing food with your community by creating your first donation
            </Text>
          </View>
        )}
      </Card>
    </Animated.View>
  );

  const renderDonationItem = ({ item }: { item: Donation }) => (
    <Animated.View style={[DonationsScreenStyles.donationItem, { opacity: fadeAnim }]}>
      <DonationItem
        donation={item}
        variant="card"
        onPress={() => navigation.navigate('DonationDetails', { donationId: item.id })}
        showActions={true}
      />
    </Animated.View>
  );

  return (
    <View style={[DonationsScreenStyles.tabContentContainer, { backgroundColor: theme.colors.background }]}>
      <FlashList
        data={myDonations}
        keyExtractor={item => item.id}
        renderItem={renderDonationItem}
        ListEmptyComponent={renderEmptyComponent}
        ListHeaderComponent={
          myDonations.length > 0 ? (
            <View style={DonationsScreenStyles.listHeader}>
              <Text style={[DonationsScreenStyles.listHeaderText, { color: theme.colors.textSecondary }]}>
                {myDonations.length} donation{myDonations.length !== 1 ? 's' : ''}
              </Text>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        contentContainerStyle={DonationsScreenStyles.listContent}
        estimatedItemSize={200}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

// Available Donations Tab Component
const AvailableDonationsTab: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  
  const {
    donations,
    hasNextPage,
    isLoading,
    isLoadingMore,
    error,
    fetchNextPage,
    refresh,
    applyFilters,
    currentFilters,
    totalCount,
  } = useDonationsInfinite({
    initialFilters: { limit: 10, sortBy: 'publishedAt', sortOrder: 'desc' },
    limit: 10,
  });


  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleRefresh = useCallback(async () => {
    await refresh();
  }, [refresh]);

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    const filters: DonationFilters = {
      ...currentFilters,
      search: query || undefined,
    };
    applyFilters(filters);
  }, [currentFilters, applyFilters]);

  const handleApplyFilters = useCallback((filters: DonationFilters) => {
    const newFilters: DonationFilters = {
      ...filters,
      search: searchQuery || undefined,
    };
    applyFilters(newFilters);
  }, [searchQuery, applyFilters]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !isLoadingMore) {
      fetchNextPage();
    }
  }, [hasNextPage, isLoadingMore, fetchNextPage]);

  const renderEmptyComponent = () => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Card elevation={2} style={DonationsScreenStyles.emptyContainer}>
        <MaterialCommunityIcons 
          name="food-variant" 
          size={64} 
          color={theme.colors.textHint} 
          style={DonationsScreenStyles.emptyIcon}
        />
        {isLoading ? (
          <View style={DonationsScreenStyles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={[DonationsScreenStyles.loadingText, { color: theme.colors.textSecondary }]}>
              Loading available donations...
            </Text>
          </View>
        ) : error ? (
          <View style={DonationsScreenStyles.errorContainer}>
            <Text style={[DonationsScreenStyles.errorText, { color: theme.colors.error }]}>
              {error}
            </Text>
            <Text 
              style={[DonationsScreenStyles.retryButton, { color: theme.colors.primary }]}
              onPress={handleRefresh}
            >
              Try Again
            </Text>
          </View>
        ) : (
          <View style={{ alignItems: 'center' }}>
            <Text style={[DonationsScreenStyles.emptyTitle, { color: theme.colors.textSecondary }]}>
              No available donations
            </Text>
            <Text style={[DonationsScreenStyles.emptySubtitle, { color: theme.colors.textHint }]}>
              {searchQuery || Object.keys(currentFilters).length > 2 
                ? 'Try adjusting your search or filters'
                : 'Check back later for new food donations in your area'
              }
            </Text>
          </View>
        )}
      </Card>
    </Animated.View>
  );

  const renderDonationItem = ({ item }: { item: Donation }) => (
    <Animated.View style={[DonationsScreenStyles.donationItem, { opacity: fadeAnim }]}>
      <DonationItem
        donation={item}
        variant="card"
        onPress={() => navigation.navigate('DonationDetails', { donationId: item.id })}
        showActions={true}
      />
    </Animated.View>
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={DonationsScreenStyles.loadingFooter}>
        <ActivityIndicator size="small" color={theme.colors.primary} />
        <Text style={[DonationsScreenStyles.loadingFooterText, { color: theme.colors.textSecondary }]}>
          Loading more...
        </Text>
      </View>
    );
  };

  return (
    <View style={[DonationsScreenStyles.tabContentContainer, { backgroundColor: theme.colors.background }]}>
      {/* Search and Filter Bar */}
      <View style={[DonationsScreenStyles.searchContainer, { backgroundColor: theme.colors.surface }]}>
        <View style={[DonationsScreenStyles.searchInputContainer, { borderColor: theme.colors.border }]}>
          <MaterialCommunityIcons name="magnify" size={20} color={theme.colors.textSecondary} />
          <TextInput
            style={[DonationsScreenStyles.searchInput, { color: theme.colors.textPrimary }]}
            placeholder="Search donations..."
            placeholderTextColor={theme.colors.textHint}
            value={searchQuery}
            onChangeText={handleSearch}
          />
        </View>
        <TouchableOpacity
          style={[DonationsScreenStyles.filterButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => setShowFilterModal(true)}
        >
          <MaterialCommunityIcons name="filter" size={20} color={theme.colors.onPrimary} />
          {(() => {
            const filterCount = Object.values(currentFilters).reduce((count, filter) => {
              if (Array.isArray(filter)) {
                return count + filter.length;
              } else if (filter !== undefined && filter !== null && filter !== '') {
                return count + 1;
              }
              return count;
            }, 0);
            
            return filterCount > 0 ? (
              <View style={[DonationsScreenStyles.filterBadge, { backgroundColor: theme.colors.onPrimary }]}>
                <Text style={[DonationsScreenStyles.filterBadgeText, { color: theme.colors.primary }]}>
                  {filterCount}
                </Text>
              </View>
            ) : null;
          })()}
        </TouchableOpacity>
      </View>

      {/* Active Filter Tags */}
      {(() => {
        const filterCount = Object.values(currentFilters).reduce((count, filter) => {
          if (Array.isArray(filter)) {
            return count + filter.length;
          } else if (filter !== undefined && filter !== null && filter !== '') {
            return count + 1;
          }
          return count;
        }, 0);
        
        return filterCount > 0 ? (
        <View style={[DonationsScreenStyles.filterTagsContainer, { backgroundColor: theme.colors.surface }]}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={DonationsScreenStyles.filterTagsScroll}
          >
            {currentFilters.search && (
              <View style={[DonationsScreenStyles.filterTag, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}>
                <MaterialCommunityIcons name="magnify" size={14} color={theme.colors.primary} />
                <Text style={[DonationsScreenStyles.filterTagText, { color: theme.colors.primary }]}>
                  {currentFilters.search}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    const newFilters = { ...currentFilters };
                    delete newFilters.search;
                    applyFilters(newFilters);
                  }}
                  style={DonationsScreenStyles.filterTagClose}
                >
                  <MaterialCommunityIcons name="close" size={14} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
            )}
            
            {currentFilters.category?.map((cat) => {
              const categoryOption = FILTER_OPTIONS.CATEGORIES.find(opt => opt.value === cat);
              return (
                <View key={cat} style={[DonationsScreenStyles.filterTag, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}>
                  <MaterialCommunityIcons name={categoryOption?.icon || 'food'} size={14} color={theme.colors.primary} />
                  <Text style={[DonationsScreenStyles.filterTagText, { color: theme.colors.primary }]}>
                    {categoryOption?.label || cat}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      const newFilters = { ...currentFilters };
                      if (newFilters.category) {
                        newFilters.category = newFilters.category.filter(c => c !== cat);
                        if (newFilters.category.length === 0) {
                          delete newFilters.category;
                        }
                      }
                      applyFilters(newFilters);
                    }}
                    style={DonationsScreenStyles.filterTagClose}
                  >
                    <MaterialCommunityIcons name="close" size={14} color={theme.colors.primary} />
                  </TouchableOpacity>
                </View>
              );
            })}

            {currentFilters.urgency?.map((urg) => {
              const urgencyOption = FILTER_OPTIONS.URGENCY_LEVELS.find(opt => opt.value === urg);
              return (
                <View key={urg} style={[DonationsScreenStyles.filterTag, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}>
                  <MaterialCommunityIcons name={urgencyOption?.icon || 'clock'} size={14} color={theme.colors.primary} />
                  <Text style={[DonationsScreenStyles.filterTagText, { color: theme.colors.primary }]}>
                    {urgencyOption?.label || urg}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      const newFilters = { ...currentFilters };
                      if (newFilters.urgency) {
                        newFilters.urgency = newFilters.urgency.filter(u => u !== urg);
                        if (newFilters.urgency.length === 0) {
                          delete newFilters.urgency;
                        }
                      }
                      applyFilters(newFilters);
                    }}
                    style={DonationsScreenStyles.filterTagClose}
                  >
                    <MaterialCommunityIcons name="close" size={14} color={theme.colors.primary} />
                  </TouchableOpacity>
                </View>
              );
            })}

            {currentFilters.isFree !== undefined && (
              <View style={[DonationsScreenStyles.filterTag, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}>
                <MaterialCommunityIcons name="gift" size={14} color={theme.colors.primary} />
                <Text style={[DonationsScreenStyles.filterTagText, { color: theme.colors.primary }]}>
                  {currentFilters.isFree ? 'Free Only' : 'Paid Only'}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    const newFilters = { ...currentFilters };
                    delete newFilters.isFree;
                    applyFilters(newFilters);
                  }}
                  style={DonationsScreenStyles.filterTagClose}
                >
                  <MaterialCommunityIcons name="close" size={14} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            {currentFilters.expiryStatus && (
              <View style={[DonationsScreenStyles.filterTag, { backgroundColor: theme.colors.primary + '15', borderColor: theme.colors.primary }]}>
                <MaterialCommunityIcons name="calendar-clock" size={14} color={theme.colors.primary} />
                <Text style={[DonationsScreenStyles.filterTagText, { color: theme.colors.primary }]}>
                  {currentFilters.expiryStatus.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    const newFilters = { ...currentFilters };
                    delete newFilters.expiryStatus;
                    applyFilters(newFilters);
                  }}
                  style={DonationsScreenStyles.filterTagClose}
                >
                  <MaterialCommunityIcons name="close" size={14} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
            )}

            <TouchableOpacity
              onPress={() => applyFilters({})}
              style={[DonationsScreenStyles.clearAllButton, { borderColor: theme.colors.textSecondary }]}
            >
              <MaterialCommunityIcons name="close-circle-multiple" size={14} color={theme.colors.textSecondary} />
              <Text style={[DonationsScreenStyles.clearAllText, { color: theme.colors.textSecondary }]}>
                Clear All
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
        ) : null;
      })()}

      {/* Results Count */}
      {donations.length > 0 && (
        <View style={DonationsScreenStyles.resultsHeader}>
          <Text style={[DonationsScreenStyles.resultsText, { color: theme.colors.textSecondary }]}>
            {totalCount > 0 ? `${donations.length} of ${totalCount}` : donations.length} donation{donations.length !== 1 ? 's' : ''}
          </Text>
        </View>
      )}

      <FlashList
        data={donations}
        keyExtractor={item => item.id}
        renderItem={renderDonationItem}
        ListEmptyComponent={renderEmptyComponent}
        ListFooterComponent={renderFooter}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && donations.length === 0}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        contentContainerStyle={DonationsScreenStyles.listContent}
        estimatedItemSize={200}
        showsVerticalScrollIndicator={false}
      />

      {/* Filter Modal */}
      <DonationFilterModal
        visible={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApplyFilters={handleApplyFilters}
        initialFilters={currentFilters}
      />
    </View>
  );
};

// Wrapper components to pass navigation prop
const AvailableDonationsTabWrapper: React.FC = () => {
  const navigation = useNavigation();
  return <AvailableDonationsTab navigation={navigation} />;
};

const MyDonationsTabWrapper: React.FC = () => {
  const navigation = useNavigation();
  return <MyDonationsTab navigation={navigation} />;
};

// Custom Tab Bar Component
const CustomTabBar = ({ state, descriptors, navigation, position }: any) => {
  const { theme } = useTheme();
  const indicatorPosition = useRef(new Animated.Value(0)).current;
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(state.index);
    
    if (position) {
      const listener = position.addListener(({ value }: { value: number }) => {
        indicatorPosition.setValue(value * TAB_WIDTH);
      });
      
      indicatorPosition.setValue(state.index * TAB_WIDTH);
      
      return () => position.removeListener(listener);
    } else {
      indicatorPosition.setValue(state.index * TAB_WIDTH);
    }
  }, [state.index, position]);

  return (
    <View style={[DonationsScreenStyles.tabBarContainer, { backgroundColor: theme.colors.surface }]}>
      <Animated.View 
        style={[
          DonationsScreenStyles.indicator, 
          {
            transform: [{ translateX: indicatorPosition }],
            backgroundColor: theme.colors.primary,
          }
        ]} 
      />
      
      {state.routes.map((route: any, index: number) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        
        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        const getTabIcon = () => {
          if (route.name === 'Available') {
            return (
              <MaterialCommunityIcons 
                name={isFocused ? "food-variant" : "food-variant-outline"} 
                size={20} 
                color={isFocused ? theme.colors.primary : theme.colors.textSecondary} 
                style={DonationsScreenStyles.tabIcon}
              />
            );
          } else if (route.name === 'MyDonations') {
            return (
              <MaterialCommunityIcons 
                name={isFocused ? "gift" : "gift-outline"} 
                size={20} 
                color={isFocused ? theme.colors.primary : theme.colors.textSecondary} 
                style={DonationsScreenStyles.tabIcon}
              />
            );
          }
          return null;
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={DonationsScreenStyles.tabButton}
            onPress={onPress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
          >
            <View style={DonationsScreenStyles.tabContent}>
              {getTabIcon()}
              <Text 
                style={[
                  DonationsScreenStyles.tabLabel,
                  {
                    color: isFocused ? theme.colors.primary : theme.colors.textSecondary,
                    fontWeight: isFocused ? '600' : '500',
                  }
                ]}
              >
                {options.tabBarLabel || route.name}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// Main Donations Screen with Custom Top Tab Navigator
const DonationsScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const screenOptions = useMemo(() => ({
    swipeEnabled: true,
    animationEnabled: true,
    lazy: false,
    lazyPreloadDistance: 1,
    optimizationsEnabled: true,
    swipeVelocityThreshold: 400,
    swipeDistanceThreshold: 80,
  }), []);

  const AvailableDonationsTabComponent = useCallback(() => (
    <AvailableDonationsTabWrapper />
  ), []);

  const MyDonationsTabComponent = useCallback(() => (
    <MyDonationsTabWrapper />
  ), []);

  return (
    <View style={[DonationsScreenStyles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[DonationsScreenStyles.header, { paddingTop: insets.top + 10 }]}>
        <View style={DonationsScreenStyles.headerContent}>
          <View style={DonationsScreenStyles.headerLeft}>
            <View style={[DonationsScreenStyles.headerIcon, { backgroundColor: theme.colors.primary }]}>
              <MaterialCommunityIcons name="package-variant" size={24} color={theme.colors.onPrimary} />
            </View>
            <View>
              <Text style={[DonationsScreenStyles.headerTitle, { color: theme.colors.textPrimary }]}>
                Donations
              </Text>
              <Text style={[DonationsScreenStyles.headerSubtitle, { color: theme.colors.textSecondary }]}>
                Find and manage food donations
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[DonationsScreenStyles.createButton, { backgroundColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('CreateDonation')}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="plus" size={20} color={theme.colors.onPrimary} />
            <Text style={[DonationsScreenStyles.createButtonText, { color: theme.colors.onPrimary }]}>
              Donate
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Custom Tab Navigator */}
      <View style={DonationsScreenStyles.tabContainer}>
        <Tab.Navigator
          initialRouteName="Available"
          screenOptions={screenOptions}
          backBehavior="none"
          tabBar={(props) => <CustomTabBar {...props} />}
        >
          <Tab.Screen
            name="Available"
            component={AvailableDonationsTabComponent}
            options={{ 
              tabBarLabel: 'Available',
              tabBarAccessibilityLabel: 'Available Donations Tab',
            }}
          />

          <Tab.Screen
            name="MyDonations"
            component={MyDonationsTabComponent}
            options={{ 
              tabBarLabel: 'My Donations',
              tabBarAccessibilityLabel: 'My Donations Tab',
            }}
          />
        </Tab.Navigator>
      </View>
    </View>
  );
};

export default DonationsScreen;
