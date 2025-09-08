import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, RefreshControl, ActivityIndicator, Dimensions, TouchableOpacity, StatusBar } from 'react-native';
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
        console.log('MyClaimsTab: Loading initial data');
        const userClaims = await getUserClaims('claimant');
        setClaims(userClaims);
      } catch (err) {
        console.error('MyClaimsTab: Error loading initial data:', err);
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
      console.error('MyClaimsTab: Error refreshing:', err);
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
      <Header
        title={`My Claims (${claims.length})`}
        showBackButton={false}
        rightComponent={
          <TouchableOpacity
            style={ClaimsScreenStyles.headerButton}
            onPress={() => navigation.navigate('CreateClaim')}
          >
            <MaterialCommunityIcons name="plus" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        }
      />
      
      {isLoading || initialLoad ? (
        <View style={ClaimsScreenStyles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[ClaimsScreenStyles.loadingText, { color: theme.colors.text }]}>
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
          <Text style={[ClaimsScreenStyles.emptyTitle, { color: theme.colors.text }]}>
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
                <Text style={[ClaimsScreenStyles.claimTitle, { color: theme.colors.text }]}>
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
                {claim.donation?.description || 'No description available'}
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
        console.log('DonorClaimsTab: Loading initial data');
        const donorClaims = await getUserClaims('donor');
        setClaims(donorClaims);
      } catch (err) {
        console.error('DonorClaimsTab: Error loading initial data:', err);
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
      console.error('DonorClaimsTab: Error refreshing:', err);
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
      <Header
        title={`Donation Claims (${claims.length})`}
        showBackButton={false}
      />
      
      {isLoading || initialLoad ? (
        <View style={ClaimsScreenStyles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={[ClaimsScreenStyles.loadingText, { color: theme.colors.text }]}>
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
          <Text style={[ClaimsScreenStyles.emptyTitle, { color: theme.colors.text }]}>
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
                <Text style={[ClaimsScreenStyles.claimTitle, { color: theme.colors.text }]}>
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

// Main Claims Screen Component
const ClaimsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  return (
    <View style={[ClaimsScreenStyles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <StatusBar barStyle={theme.dark ? 'light-content' : 'dark-content'} backgroundColor={theme.colors.background} />
      
      <Header
        title="Claims"
        showBackButton={false}
        rightComponent={
          <TouchableOpacity
            style={ClaimsScreenStyles.headerButton}
            onPress={() => navigation.navigate('CreateClaim')}
          >
            <MaterialCommunityIcons name="plus" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        }
      />

      <Tab.Navigator
        screenOptions={{
          tabBarStyle: {
            backgroundColor: theme.colors.surface,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: theme.colors.border,
          },
          tabBarLabelStyle: {
            fontSize: 14,
            fontWeight: '600',
            textTransform: 'none',
          },
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.textSecondary,
          tabBarIndicatorStyle: {
            backgroundColor: theme.colors.primary,
            height: 3,
          },
        }}
      >
        <Tab.Screen 
          name="MyClaims" 
          component={MyClaimsTab}
          options={{
            title: 'My Claims',
            tabBarIcon: ({ color, focused }) => (
              <MaterialCommunityIcons 
                name={focused ? "hand-heart" : "hand-heart-outline"} 
                size={20} 
                color={color} 
              />
            ),
          }}
        />
        <Tab.Screen 
          name="DonorClaims" 
          component={DonorClaimsTab}
          options={{
            title: 'Donation Claims',
            tabBarIcon: ({ color, focused }) => (
              <MaterialCommunityIcons 
                name={focused ? "gift" : "gift-outline"} 
                size={20} 
                color={color} 
              />
            ),
          }}
        />
      </Tab.Navigator>
    </View>
  );
};

export default ClaimsScreen;
