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

  // Transform pickup data for display
  const transformedData = pickups.map(pickup => ({
    id: pickup.id,
    title: pickup.claim.donation.title,
    description: pickup.claim.donation.description || 'Food donation for pickup',
    status: pickup.status,
    date: new Date(pickup.assignedAt),
    location: `${pickup.claim.donation.pickupAddress.street}, ${pickup.claim.donation.pickupAddress.city}`,
    donor: pickup.claim.donation.donor?.profile?.firstName + ' ' + pickup.claim.donation.donor?.profile?.lastName || 'Unknown',
    charity: pickup.claim.claimant?.profile?.firstName + ' ' + pickup.claim.claimant?.profile?.lastName || 'Unknown',
    volunteer: pickup.volunteer?.profile?.firstName + ' ' + pickup.volunteer?.profile?.lastName || 'Unassigned',
    category: pickup.claim.donation.category,
    quantity: pickup.claim.donation.quantity,
    unit: pickup.claim.donation.unit,
  }));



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