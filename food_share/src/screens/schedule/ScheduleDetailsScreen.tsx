import React from 'react';
import { View, Text, TouchableOpacity, StatusBar } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import ScheduleItem from '../../components/schedule/ScheduleItem';
import { dummyPickups } from '../../data/pickups';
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
  const { sectionKey, sectionTitle, sectionIcon } = route.params as RouteParams;

  // Filter pickups based on section
  const getFilteredPickups = () => {
    switch (sectionKey) {
      case 'scheduled':
        return dummyPickups.filter(p => p.status === 'scheduled');
      case 'inProgress':
        return dummyPickups.filter(p => p.status === 'in_progress' || p.status === 'picked_up' || p.status === 'in_transit');
      case 'completed':
        return dummyPickups.filter(p => p.status === 'delivered');
      default:
        return [];
    }
  };

  const pickups = getFilteredPickups();

  // Transform pickup data for display
  const transformedData = pickups.map(pickup => ({
    id: pickup.id,
    title: pickup.donation.title,
    description: pickup.donation.description || 'Food donation for pickup',
    status: pickup.status,
    date: new Date(pickup.scheduledTime),
    location: `${pickup.pickupAddress.street}, ${pickup.pickupAddress.city}`,
    donor: pickup.donor.fullName,
    charity: pickup.charity.fullName,
    volunteer: pickup.volunteer?.fullName || 'Unassigned',
    category: pickup.donation.category,
    quantity: pickup.donation.quantity,
    unit: pickup.donation.unit,
  }));

  const getStatusGradient = (status: string) => {
    switch (status) {
      case 'scheduled': return ['#2E7D32', '#4CAF50']; // Green gradient (your theme)
      case 'in_progress': return ['#FF6F00', '#FFB74D']; // Orange gradient
      case 'picked_up': return ['#FF8F00', '#FFCC02']; // Amber gradient
      case 'delivered': return ['#4CAF50', '#81C784']; // Light green gradient
      default: return ['#757575', '#9E9E9E']; // Gray gradient
    }
  };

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
        colors={getStatusGradient('scheduled')}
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