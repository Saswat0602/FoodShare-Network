import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { View, Text, RefreshControl, ActivityIndicator, Dimensions, Animated, TouchableOpacity, StatusBar } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useClaims } from '../../hooks/useClaims';
import Header from '../../components/common/Header';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Claim } from '../../types/claims';
import ClaimsScreenStyles from './ClaimsScreenStyles';
import { useNavigation } from '@react-navigation/native';
import { logger } from '../../utils/logger';

const Tab = createMaterialTopTabNavigator();

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TAB_WIDTH = SCREEN_WIDTH / 2; // 2 tabs

// My Claims Tab Component (as claimant)
const MyClaimsTab: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { getUserClaims, isLoading, error } = useClaims();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        logger.debug('MyClaimsTab: Loading initial data');
        const userClaims = await getUserClaims('claimant');
        setClaims(userClaims);
      } catch (err) {
        logger.error('MyClaimsTab: Error loading initial data:', err);
      } finally {
        setInitialLoad(false);
      }
    };

    if (initialLoad) {
      loadData();
    }
  }, [initialLoad, getUserClaims]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const userClaims = await getUserClaims('claimant');
      setClaims(userClaims);
    } catch (err) {
      logger.error('MyClaimsTab: Error refreshing:', err);
    }
    setRefreshing(false);
  }, [getUserClaims]);

  const handleClaimPress = useCallback((claim: Claim) => {
    navigation.navigate('ClaimDetails', { claim });
  }, [navigation]);

  const emptyStateConfig = {
    icon: "hand-heart-outline",
    title: "No claims yet",
    subtitle: "Browse available donations and make your first claim to help reduce food waste."
  };

  return (
    <View style={[ClaimsScreenStyles.tabContentContainer, { backgroundColor: theme.colors.background }]}>
      {isLoading || initialLoad ? (
        <View style={ClaimsScreenStyles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[ClaimsScreenStyles.loadingText, { color: theme.colors.textPrimary }]}>
            Loading your claims...
          </Text>
        </View>
      ) : error ? (
        <View style={ClaimsScreenStyles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle-outline" size={48} color={theme.colors.error} />
          <Text style={[ClaimsScreenStyles.errorText, { color: theme.colors.error }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[ClaimsScreenStyles.retryButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleRefresh}
          >
            <Text style={ClaimsScreenStyles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : claims.length === 0 ? (
        <View style={ClaimsScreenStyles.emptyContainer}>
          <MaterialCommunityIcons 
            name={emptyStateConfig.icon} 
            size={64} 
            color={theme.colors.textSecondary} 
          />
          <Text style={[ClaimsScreenStyles.emptyTitle, { color: theme.colors.textPrimary }]}>
            {emptyStateConfig.title}
          </Text>
          <Text style={[ClaimsScreenStyles.emptySubtitle, { color: theme.colors.textSecondary }]}>
            {emptyStateConfig.subtitle}
          </Text>
        </View>
      ) : (
        <View style={ClaimsScreenStyles.claimsList}>
          {claims.map((claim) => (
            <TouchableOpacity
              key={claim.id}
              style={[ClaimsScreenStyles.claimItem, { backgroundColor: theme.colors.surface }]}
              onPress={() => handleClaimPress(claim)}
            >
              <View style={ClaimsScreenStyles.claimHeader}>
                <Text style={[ClaimsScreenStyles.claimTitle, { color: theme.colors.textPrimary }]}>
                  {claim.donation?.title || 'Food Donation'}
                </Text>
                <View style={[
                  ClaimsScreenStyles.statusBadge,
                  { backgroundColor: theme.colors.primary + '20' }
                ]}>
                  <Text style={[ClaimsScreenStyles.statusText, { color: theme.colors.primary }]}>
                    {claim.status}
                  </Text>
                </View>
              </View>
              <Text style={[ClaimsScreenStyles.claimDescription, { color: theme.colors.textSecondary }]}>
                {claim.donation?.title || 'No description available'}
              </Text>
              <Text style={[ClaimsScreenStyles.claimDate, { color: theme.colors.textSecondary }]}>
                Claimed on {new Date(claim.createdAt).toLocaleDateString()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

// Donor Claims Tab Component (claims on my donations)
const DonorClaimsTab: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { getUserClaims, isLoading, error } = useClaims();
  const [claims, setClaims] = useState<Claim[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  // Load data on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        logger.debug('DonorClaimsTab: Loading initial data');
        const donorClaims = await getUserClaims('donor');
        setClaims(donorClaims);
      } catch (err) {
        logger.error('DonorClaimsTab: Error loading initial data:', err);
      } finally {
        setInitialLoad(false);
      }
    };

    if (initialLoad) {
      loadData();
    }
  }, [initialLoad, getUserClaims]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const donorClaims = await getUserClaims('donor');
      setClaims(donorClaims);
    } catch (err) {
      logger.error('DonorClaimsTab: Error refreshing:', err);
    }
    setRefreshing(false);
  }, [getUserClaims]);

  const handleClaimPress = useCallback((claim: Claim) => {
    navigation.navigate('DonorClaimManagement', { claim });
  }, [navigation]);

  const emptyStateConfig = {
    icon: "gift-outline",
    title: "No claims on your donations",
    subtitle: "When people claim your donations, they'll appear here for you to manage."
  };

  return (
    <View style={[ClaimsScreenStyles.tabContentContainer, { backgroundColor: theme.colors.background }]}>
      {isLoading || initialLoad ? (
        <View style={ClaimsScreenStyles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[ClaimsScreenStyles.loadingText, { color: theme.colors.textPrimary }]}>
            Loading donation claims...
          </Text>
        </View>
      ) : error ? (
        <View style={ClaimsScreenStyles.errorContainer}>
          <MaterialCommunityIcons name="alert-circle-outline" size={48} color={theme.colors.error} />
          <Text style={[ClaimsScreenStyles.errorText, { color: theme.colors.error }]}>
            {error}
          </Text>
          <TouchableOpacity
            style={[ClaimsScreenStyles.retryButton, { backgroundColor: theme.colors.primary }]}
            onPress={handleRefresh}
          >
            <Text style={ClaimsScreenStyles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : claims.length === 0 ? (
        <View style={ClaimsScreenStyles.emptyContainer}>
          <MaterialCommunityIcons 
            name={emptyStateConfig.icon} 
            size={64} 
            color={theme.colors.textSecondary} 
          />
          <Text style={[ClaimsScreenStyles.emptyTitle, { color: theme.colors.textPrimary }]}>
            {emptyStateConfig.title}
          </Text>
          <Text style={[ClaimsScreenStyles.emptySubtitle, { color: theme.colors.textSecondary }]}>
            {emptyStateConfig.subtitle}
          </Text>
        </View>
      ) : (
        <View style={ClaimsScreenStyles.claimsList}>
          {claims.map((claim) => (
            <TouchableOpacity
              key={claim.id}
              style={[ClaimsScreenStyles.claimItem, { backgroundColor: theme.colors.surface }]}
              onPress={() => handleClaimPress(claim)}
            >
              <View style={ClaimsScreenStyles.claimHeader}>
                <Text style={[ClaimsScreenStyles.claimTitle, { color: theme.colors.textPrimary }]}>
                  {claim.donation?.title || 'Food Donation'}
                </Text>
                <View style={[
                  ClaimsScreenStyles.statusBadge,
                  { backgroundColor: theme.colors.primary + '20' }
                ]}>
                  <Text style={[ClaimsScreenStyles.statusText, { color: theme.colors.primary }]}>
                    {claim.status}
                  </Text>
                </View>
              </View>
              <Text style={[ClaimsScreenStyles.claimDescription, { color: theme.colors.textSecondary }]}>
                Claimed by {claim.claimant?.profile?.firstName || 'Unknown User'}
              </Text>
              <Text style={[ClaimsScreenStyles.claimDate, { color: theme.colors.textSecondary }]}>
                Claimed on {new Date(claim.createdAt).toLocaleDateString()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

// Custom Tab Bar Component (exactly like donations screen)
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
    <View style={[ClaimsScreenStyles.tabBarContainer, { backgroundColor: theme.colors.surface }]}>
      <Animated.View 
        style={[
          ClaimsScreenStyles.indicator, 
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
          if (route.name === 'MyClaims') {
            return (
              <MaterialCommunityIcons 
                name={isFocused ? "hand-heart" : "hand-heart-outline"} 
                size={20} 
                color={isFocused ? theme.colors.primary : theme.colors.textSecondary} 
                style={ClaimsScreenStyles.tabIcon}
              />
            );
          } else if (route.name === 'DonorClaims') {
            return (
              <MaterialCommunityIcons 
                name={isFocused ? "gift" : "gift-outline"} 
                size={20} 
                color={isFocused ? theme.colors.primary : theme.colors.textSecondary} 
                style={ClaimsScreenStyles.tabIcon}
              />
            );
          }
          return null;
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={ClaimsScreenStyles.tabButton}
            onPress={onPress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
          >
            <View style={ClaimsScreenStyles.tabContent}>
              {getTabIcon()}
              <Text 
                style={[
                  ClaimsScreenStyles.tabLabel,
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

// Wrapper components for tabs
const MyClaimsTabWrapper = () => {
  const navigation = useNavigation();
  return <MyClaimsTab navigation={navigation} />;
};

const DonorClaimsTabWrapper = () => {
  const navigation = useNavigation();
  return <DonorClaimsTab navigation={navigation} />;
};

// Main Claims Screen with Custom Top Tab Navigator
const ClaimsScreen: React.FC<any> = ({ navigation }) => {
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

  const MyClaimsTabComponent = useCallback(() => (
    <MyClaimsTabWrapper />
  ), []);

  const DonorClaimsTabComponent = useCallback(() => (
    <DonorClaimsTabWrapper />
  ), []);

  return (
    <View style={[ClaimsScreenStyles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <Header 
        title="Claims"
      />

      {/* Custom Tab Navigator */}
      <View style={ClaimsScreenStyles.tabContainer}>
        <Tab.Navigator
          initialRouteName="MyClaims"
          screenOptions={screenOptions}
          backBehavior="none"
          tabBar={(props) => <CustomTabBar {...props} />}
        >
          <Tab.Screen
            name="MyClaims"
            component={MyClaimsTabComponent}
            options={{ 
              tabBarLabel: 'My Claims',
              tabBarAccessibilityLabel: 'My Claims Tab',
            }}
          />

          <Tab.Screen
            name="DonorClaims"
            component={DonorClaimsTabComponent}
            options={{ 
              tabBarLabel: 'Donation Claims',
              tabBarAccessibilityLabel: 'Donation Claims Tab',
            }}
          />
        </Tab.Navigator>
      </View>
    </View>
  );
};

export default ClaimsScreen;