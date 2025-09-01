import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, RefreshControl, ActivityIndicator, Dimensions, Animated } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import DonationItem from '../../components/donations/DonationItem';
import Card from '../../components/common/Card';
import Header from '../../components/common/Header';
import { FlashList } from '@shopify/flash-list';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Donation } from '../../types/donations';
import DonationsScreenStyles from './DonationsScreenStyles';
import { useNavigation } from '@react-navigation/native';

const Tab = createMaterialTopTabNavigator();

const { width } = Dimensions.get('window');

// My Donations Tab Component
const MyDonationsTab: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();
  const { myDonations, loading, error, getMyDonations } = useDonations();
  const [refreshing, setRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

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
        {loading ? (
          <View style={DonationsScreenStyles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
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
    <View style={[DonationsScreenStyles.tabContent, { backgroundColor: theme.colors.background }]}>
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
  const { donations, loading, error, getDonations } = useDonations();
  const [refreshing, setRefreshing] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await getDonations();
    setRefreshing(false);
  }, [getDonations]);

  const renderEmptyComponent = () => (
    <Animated.View style={{ opacity: fadeAnim }}>
      <Card elevation={2} style={DonationsScreenStyles.emptyContainer}>
        <MaterialCommunityIcons 
          name="food-variant" 
          size={64} 
          color={theme.colors.textHint} 
          style={DonationsScreenStyles.emptyIcon}
        />
        {loading ? (
          <View style={DonationsScreenStyles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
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
              Check back later for new food donations in your area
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
    <View style={[DonationsScreenStyles.tabContent, { backgroundColor: theme.colors.background }]}>
      <FlashList
        data={donations}
        keyExtractor={item => item.id}
        renderItem={renderDonationItem}
        ListEmptyComponent={renderEmptyComponent}
        ListHeaderComponent={
          donations.length > 0 ? (
            <View style={DonationsScreenStyles.listHeader}>
              <Text style={[DonationsScreenStyles.listHeaderText, { color: theme.colors.textSecondary }]}>
                {donations.length} available donation{donations.length !== 1 ? 's' : ''}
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

// Wrapper components to pass navigation prop
const AvailableDonationsTabWrapper: React.FC = () => {
  const navigation = useNavigation();
  return <AvailableDonationsTab navigation={navigation} />;
};

const MyDonationsTabWrapper: React.FC = () => {
  const navigation = useNavigation();
  return <MyDonationsTab navigation={navigation} />;
};

// Main Donations Screen with Top Tab Navigator
const DonationsScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();

  return (
    <View style={[DonationsScreenStyles.container, { backgroundColor: theme.colors.background }]}>
      <Header 
        title="Donations"
        rightIcon="plus"
        onRightPress={() => navigation.navigate('CreateDonation')}
      />
      
      <Tab.Navigator
        style={DonationsScreenStyles.tabNavigator}
        screenOptions={{
          tabBarStyle: {
            ...DonationsScreenStyles.tabBar,
            backgroundColor: theme.colors.surface,
            borderBottomColor: theme.colors.border,
          },
          tabBarIndicatorStyle: {
            ...DonationsScreenStyles.tabIndicator,
            backgroundColor: theme.colors.primary,
          },
          tabBarLabelStyle: {
            ...DonationsScreenStyles.tabLabel,
            color: theme.colors.textPrimary,
          },
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.textSecondary,
          tabBarPressColor: theme.colors.primary + '20',
        }}
      >
        <Tab.Screen 
          name="Available" 
          component={AvailableDonationsTabWrapper}
          options={{
            tabBarLabel: 'Available Donations',
            tabBarIcon: ({ color, focused }) => (
              <MaterialCommunityIcons 
                name={focused ? "food-variant" : "food-variant-outline"} 
                size={24} 
                color={color} 
              />
            ),
          }}
        />
        <Tab.Screen 
          name="MyDonations" 
          component={MyDonationsTabWrapper}
          options={{
            tabBarLabel: 'My Donations',
            tabBarIcon: ({ color, focused }) => (
              <MaterialCommunityIcons 
                name={focused ? "gift" : "gift-outline"} 
                size={24} 
                color={color} 
              />
            ),
          }}
        />
      </Tab.Navigator>
    </View>
  );
};

export default DonationsScreen;
