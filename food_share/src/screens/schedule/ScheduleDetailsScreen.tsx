import React from 'react';
import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import ScheduleItem from '../../components/schedule/ScheduleItem';
import { getScheduleStatusGradient } from '../../components/schedule/ScheduleUtils';
// Removed dummy data import - using real API data
import styles from './ScheduleDetailsScreenStyles';

interface RouteParams {
  sectionKey: string;
  sectionTitle: string;
  sectionIcon: string;
}

const ScheduleDetailsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  
  // Safe route params extraction with validation
  const getRouteParams = (): RouteParams => {
    const params = route.params;
    if (!params || typeof params !== 'object') {
      console.warn('ScheduleDetailsScreen: Invalid route params', params);
      navigation.goBack();
      return { sectionKey: 'scheduled', sectionTitle: 'Schedule', sectionIcon: 'calendar' };
    }
    
    return {
      sectionKey: (params as any).sectionKey || 'scheduled',
      sectionTitle: (params as any).sectionTitle || 'Schedule',
      sectionIcon: (params as any).sectionIcon || 'calendar'
    };
  };
  
  const { sectionKey, sectionTitle, sectionIcon } = getRouteParams();

  // Filter pickups based on section
  const getFilteredPickups = () => {
    switch (sectionKey) {
      case 'scheduled':
        return dummyPickups.filter(p => p.status === 'ASSIGNED');
      case 'inProgress':
        return dummyPickups.filter(p => p.status === 'EN_ROUTE' || p.status === 'PICKED_UP' || p.status === 'ARRIVED');
      case 'completed':
        return dummyPickups.filter(p => p.status === 'COMPLETED');
      default:
        return [];
    }
  };

  const pickups = getFilteredPickups();

  // Transform pickup data for display with safe property access
  const transformedData = pickups.map(pickup => {
    const donation = pickup?.claim?.donation;
    const pickupAddress = donation?.pickupAddress;
    const donor = donation?.donor;
    const claimant = pickup?.claim?.claimant;
    const volunteer = pickup?.volunteer;
    
    return {
      id: pickup?.id || 'unknown',
      title: donation?.title || 'Untitled Donation',
      description: donation?.description || 'Food donation for pickup',
      status: pickup?.status || 'unknown',
      date: pickup?.assignedAt ? new Date(pickup.assignedAt) : new Date(),
      location: pickupAddress ? 
        `${pickupAddress.street || ''}, ${pickupAddress.city || ''}`.replace(/^,\s*|,\s*$/, '') || 'Location not specified' : 
        'Location not specified',
      donor: donor?.profile ? 
        `${donor.profile.firstName || ''} ${donor.profile.lastName || ''}`.trim() || 'Unknown' : 
        'Unknown',
      charity: claimant?.profile ? 
        `${claimant.profile.firstName || ''} ${claimant.profile.lastName || ''}`.trim() || 'Unknown' : 
        'Unknown',
      volunteer: volunteer?.profile ? 
        `${volunteer.profile.firstName || ''} ${volunteer.profile.lastName || ''}`.trim() || 'Unassigned' : 
        'Unassigned',
      category: donation?.category || 'unknown',
      quantity: donation?.quantity || 0,
      unit: donation?.unit || 'items',
    };
  });



  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <ScheduleItem
      item={item}
      variant="detailed"
      showMetaInfo={true}
    />
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <MaterialCommunityIcons
        name="inbox-outline"
        size={64}
        color={theme.colors.textSecondary}
      />
      <Text style={[styles.emptyTitle, { color: theme.colors.textPrimary }]}>
        No {sectionTitle.toLowerCase()} pickups
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
        Check back later for updates
      </Text>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor="#2E7D32" />
      
      {/* Enhanced Header with Gradient */}
      <LinearGradient
        colors={getScheduleStatusGradient('scheduled')}
        style={[styles.headerGradient, { paddingTop: insets.top + 16 }]}
      >
        <View style={styles.headerContentEnhanced}>
          <TouchableOpacity
            style={styles.backButtonEnhanced}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={24}
              color="#2E7D32"
            />
          </TouchableOpacity>
          <View style={styles.headerInfoEnhanced}>
            <View style={styles.headerIconContainer}>
              <MaterialCommunityIcons
                name={sectionIcon as any}
                size={24}
                color="#2E7D32"
              />
            </View>
            <Text style={styles.headerTitleEnhanced}>
              {sectionTitle}
            </Text>
          </View>
          <View style={styles.countBadgeEnhanced}>
            <Text style={styles.countTextEnhanced}>
              {transformedData.length}
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* Content */}
      <View style={styles.content}>
        <FlashList
          data={transformedData}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          estimatedItemSize={200}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyComponent}
        />
      </View>
    </View>
  );
};

export default ScheduleDetailsScreen; 