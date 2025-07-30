import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { dummyPickups } from '../../data/pickups';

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#2E7D32';
      case 'in_progress': return '#FF6F00';
      case 'picked_up': return '#2196F3';
      case 'delivered': return '#4CAF50';
      default: return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return 'calendar-clock';
      case 'in_progress': return 'truck-fast';
      case 'picked_up': return 'package-variant';
      case 'delivered': return 'check-circle';
      default: return 'help-circle';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => (
    <View style={[styles.itemCard, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.itemHeader}>
        <View style={[styles.itemIcon, { backgroundColor: getStatusColor(item.status) + '15' }]}>
          <MaterialCommunityIcons
            name={getStatusIcon(item.status)}
            size={24}
            color={getStatusColor(item.status)}
          />
        </View>
        <View style={styles.itemInfo}>
          <Text style={[styles.itemTitle, { color: theme.colors.textPrimary }]}>
            {item.title}
          </Text>
          <Text style={[styles.itemDescription, { color: theme.colors.textSecondary }]}>
            {item.description}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
          <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
            {item.status.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.itemDetails}>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="map-marker" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            {item.location}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="clock-outline" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            {formatDate(item.date)}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="account" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            Donor: {item.donor}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="home" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            Charity: {item.charity}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="truck" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            Volunteer: {item.volunteer}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <MaterialCommunityIcons name="scale" size={16} color={theme.colors.textSecondary} />
          <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
            {item.quantity} {item.unit} • {item.category}
          </Text>
        </View>
      </View>
    </View>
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
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={24}
              color={theme.colors.textPrimary}
            />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <MaterialCommunityIcons
              name={sectionIcon as any}
              size={24}
              color={getStatusColor('scheduled')}
            />
            <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
              {sectionTitle}
            </Text>
          </View>
          <View style={[styles.countBadge, { backgroundColor: getStatusColor('scheduled') }]}>
            <Text style={[styles.countText, { color: 'white' }]}>
              {transformedData.length}
            </Text>
          </View>
        </View>
      </View>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  countBadge: {
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    minWidth: 32,
    alignItems: 'center',
  },
  countText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingTop: 16,
    paddingBottom: 20,
  },
  itemCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  itemDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
});

export default ScheduleDetailsScreen; 