import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Dimensions,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FlashList } from '@shopify/flash-list';
import { FoodCategory } from '../../types';

const { width } = Dimensions.get('window');

const SmartMatchingScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'matches' | 'preferences' | 'alerts' | 'insights'>('matches');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<FoodCategory[]>([]);
  const [selectedUrgency, setSelectedUrgency] = useState<string[]>([]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Refresh matching data
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const renderMatchCard = (match: any, index: number) => (
    <View style={[styles.matchCard, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.matchHeader}>
        <View style={styles.matchScore}>
          <Text style={[styles.matchScoreText, { color: theme.colors.primary }]}>
            {match.relevanceScore.score}%
          </Text>
          <Text style={[styles.matchScoreLabel, { color: theme.colors.textSecondary }]}>
            Match
          </Text>
        </View>
        <View style={styles.matchQuality}>
          <View style={[
            styles.qualityBadge,
            { backgroundColor: match.matchQuality === 'excellent' ? '#4CAF50' : 
                         match.matchQuality === 'good' ? '#8BC34A' :
                         match.matchQuality === 'fair' ? '#FF9800' : '#F44336' }
          ]}>
            <Text style={styles.qualityText}>{match.matchQuality}</Text>
          </View>
        </View>
      </View>

      <View style={styles.matchContent}>
        <Text style={[styles.donationTitle, { color: theme.colors.textPrimary }]}>
          {match.donation.title}
        </Text>
        <Text style={[styles.donationDescription, { color: theme.colors.textSecondary }]}>
          {match.donation.description}
        </Text>

        <View style={styles.donationDetails}>
          <View style={styles.detailItem}>
            <Icon name="tag" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {match.donation.category}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Icon name="clock" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {match.donation.urgency}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <Icon name="map-marker" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {match.distance ? `${match.distance.toFixed(1)} km` : 'Nearby'}
            </Text>
          </View>
        </View>

        <View style={styles.donorInfo}>
          <View style={[styles.donorAvatar, { backgroundColor: theme.colors.primary + '20' }]}>
            <Text style={[styles.donorAvatarText, { color: theme.colors.primary }]}>
              {match.donor.profile?.firstName?.[0] || 'D'}
            </Text>
          </View>
          <View style={styles.donorDetails}>
            <Text style={[styles.donorName, { color: theme.colors.textPrimary }]}>
              {match.donor.profile?.firstName} {match.donor.profile?.lastName}
            </Text>
            <View style={styles.donorRating}>
              <Icon name="star" size={14} color="#FFD700" />
              <Text style={[styles.ratingText, { color: theme.colors.textSecondary }]}>
                {match.donor.profile?.averageRating?.toFixed(1) || '4.5'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.matchReasons}>
          <Text style={[styles.reasonsTitle, { color: theme.colors.textPrimary }]}>
            Why this matches you:
          </Text>
          {match.relevanceScore.reasons.slice(0, 3).map((reason: string, idx: number) => (
            <View key={idx} style={styles.reasonItem}>
              <Icon name="check-circle" size={14} color="#4CAF50" />
              <Text style={[styles.reasonText, { color: theme.colors.textSecondary }]}>
                {reason}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.matchActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.claimButton]}
          onPress={() => navigation.navigate('ClaimDetails' as never, { donationId: match.donation.id } as never)}
        >
          <Icon name="hand-heart" size={16} color="#FFFFFF" />
          <Text style={styles.claimButtonText}>Claim</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.saveButton]}
          onPress={() => {/* Save match */}}
        >
          <Icon name="bookmark-outline" size={16} color={theme.colors.primary} />
          <Text style={[styles.saveButtonText, { color: theme.colors.primary }]}>Save</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.likeButton]}
          onPress={() => {/* Like match */}}
        >
          <Icon name="heart-outline" size={16} color={theme.colors.primary} />
          <Text style={[styles.likeButtonText, { color: theme.colors.primary }]}>Like</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderPreferencesTab = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Dietary Preferences */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Dietary Preferences
        </Text>
        <View style={styles.preferencesGrid}>
          {[
            'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free',
            'Nut-Free', 'Halal', 'Kosher', 'Low-Sodium'
          ].map((preference) => (
            <TouchableOpacity
              key={preference}
              style={[styles.preferenceChip, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.preferenceText, { color: theme.colors.textPrimary }]}>
                {preference}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Category Preferences */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Preferred Categories
        </Text>
        <View style={styles.preferencesGrid}>
          {(['vegetables', 'fruits', 'bread', 'dairy', 'meat', 'canned', 'frozen', 'pantry', 'beverages', 'snacks'] as FoodCategory[]).map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.preferenceChip,
                { backgroundColor: theme.colors.surface },
                selectedCategories.includes(category) && { backgroundColor: theme.colors.primary + '20' }
              ]}
              onPress={() => {
                if (selectedCategories.includes(category)) {
                  setSelectedCategories(selectedCategories.filter(c => c !== category));
                } else {
                  setSelectedCategories([...selectedCategories, category]);
                }
              }}
            >
              <Text style={[
                styles.preferenceText,
                { color: selectedCategories.includes(category) ? theme.colors.primary : theme.colors.textPrimary }
              ]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Location Preferences */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Location Preferences
        </Text>
        <View style={styles.locationCard}>
          <View style={styles.locationInput}>
            <Icon name="map-marker" size={20} color={theme.colors.textSecondary} />
            <TextInput
              style={[styles.input, { color: theme.colors.textPrimary }]}
              placeholder="Enter your location"
              placeholderTextColor={theme.colors.textSecondary}
            />
          </View>
          <View style={styles.distanceSlider}>
            <Text style={[styles.distanceLabel, { color: theme.colors.textPrimary }]}>
              Max Distance: 5 km
            </Text>
            {/* Add slider component here */}
          </View>
        </View>
      </View>

      {/* Time Preferences */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Pickup Time Preferences
        </Text>
        <View style={styles.timePreferences}>
          {[
            'Morning (6AM-12PM)', 'Afternoon (12PM-6PM)', 
            'Evening (6PM-12AM)', 'Night (12AM-6AM)'
          ].map((timeSlot) => (
            <TouchableOpacity
              key={timeSlot}
              style={[styles.timeChip, { backgroundColor: theme.colors.surface }]}
            >
              <Text style={[styles.timeText, { color: theme.colors.textPrimary }]}>
                {timeSlot}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderAlertsTab = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Active Alerts */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Active Alerts
        </Text>
        <View style={styles.alertsList}>
          {[
            { type: 'category', title: 'Fresh Produce Alert', description: 'New vegetables available', priority: 'high' },
            { type: 'donor', title: 'Sarah Johnson', description: 'Has new donations', priority: 'medium' },
            { type: 'location', title: 'Downtown Area', description: 'Multiple donations nearby', priority: 'low' },
          ].map((alert, index) => (
            <View key={index} style={[styles.alertCard, { backgroundColor: theme.colors.surface }]}>
              <View style={[
                styles.alertPriority,
                { backgroundColor: alert.priority === 'high' ? '#F44336' : 
                               alert.priority === 'medium' ? '#FF9800' : '#4CAF50' }
              ]} />
              <View style={styles.alertContent}>
                <Text style={[styles.alertTitle, { color: theme.colors.textPrimary }]}>
                  {alert.title}
                </Text>
                <Text style={[styles.alertDescription, { color: theme.colors.textSecondary }]}>
                  {alert.description}
                </Text>
              </View>
              <TouchableOpacity style={styles.alertAction}>
                <Icon name="eye" size={20} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </View>

      {/* Create New Alert */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Create New Alert
        </Text>
        <TouchableOpacity
          style={[styles.createAlertButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => {/* Navigate to create alert */}}
        >
          <Icon name="plus" size={20} color="#FFFFFF" />
          <Text style={styles.createAlertText}>Create Alert</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderInsightsTab = () => (
    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
      {/* Matching Insights */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Your Matching Insights
        </Text>
        <View style={styles.insightsGrid}>
          <View style={[styles.insightCard, { backgroundColor: theme.colors.surface }]}>
            <Icon name="trending-up" size={24} color="#4CAF50" />
            <Text style={[styles.insightValue, { color: theme.colors.textPrimary }]}>87%</Text>
            <Text style={[styles.insightLabel, { color: theme.colors.textSecondary }]}>
              Match Success Rate
            </Text>
          </View>
          <View style={[styles.insightCard, { backgroundColor: theme.colors.surface }]}>
            <Icon name="clock" size={24} color="#2196F3" />
            <Text style={[styles.insightValue, { color: theme.colors.textPrimary }]}>2.3h</Text>
            <Text style={[styles.insightLabel, { color: theme.colors.textSecondary }]}>
              Avg Response Time
            </Text>
          </View>
          <View style={[styles.insightCard, { backgroundColor: theme.colors.surface }]}>
            <Icon name="heart" size={24} color="#FF6B6B" />
            <Text style={[styles.insightValue, { color: theme.colors.textPrimary }]}>156</Text>
            <Text style={[styles.insightLabel, { color: theme.colors.textSecondary }]}>
              Successful Matches
            </Text>
          </View>
        </View>
      </View>

      {/* Improvement Suggestions */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          Improve Your Matches
        </Text>
        <View style={styles.suggestionsList}>
          {[
            'Add more dietary preferences to get better matches',
            'Update your location for more accurate distance calculations',
            'Set preferred pickup times to avoid scheduling conflicts',
            'Rate your matches to help improve recommendations',
          ].map((suggestion, index) => (
            <View key={index} style={[styles.suggestionCard, { backgroundColor: theme.colors.surface }]}>
              <Icon name="lightbulb-outline" size={20} color="#FF9800" />
              <Text style={[styles.suggestionText, { color: theme.colors.textPrimary }]}>
                {suggestion}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  const renderTabHeader = () => (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'matches' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('matches')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'matches' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Matches
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'preferences' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('preferences')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'preferences' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Preferences
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'alerts' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('alerts')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'alerts' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Alerts
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === 'insights' && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab('insights')}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === 'insights' ? '#FFFFFF' : theme.colors.textSecondary }
        ]}>
          Insights
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'matches':
        return (
          <View style={styles.matchesContainer}>
            {/* Search Bar */}
            <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface }]}>
              <Icon name="magnify" size={20} color={theme.colors.textSecondary} />
              <TextInput
                style={[styles.searchInput, { color: theme.colors.textPrimary }]}
                placeholder="Search matches..."
                placeholderTextColor={theme.colors.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              <TouchableOpacity>
                <Icon name="filter-variant" size={20} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>

            {/* Matches List */}
            <FlashList
              data={[
                {
                  id: '1',
                  donation: {
                    id: '1',
                    title: 'Fresh Vegetables',
                    description: 'Assorted fresh vegetables from local garden',
                    category: 'vegetables',
                    urgency: 'medium',
                  },
                  donor: {
                    profile: { firstName: 'Sarah', lastName: 'Johnson', averageRating: 4.8 }
                  },
                  relevanceScore: { score: 95, reasons: ['Matches your dietary preferences', 'Close to your location', 'From a highly-rated donor'] },
                  matchQuality: 'excellent',
                  distance: 1.2,
                },
                {
                  id: '2',
                  donation: {
                    id: '2',
                    title: 'Bread and Pastries',
                    description: 'Freshly baked bread and pastries',
                    category: 'bread',
                    urgency: 'high',
                  },
                  donor: {
                    profile: { firstName: 'Mike', lastName: 'Chen', averageRating: 4.6 }
                  },
                  relevanceScore: { score: 87, reasons: ['Matches your preferred category', 'High urgency item', 'Good donor rating'] },
                  matchQuality: 'good',
                  distance: 2.1,
                },
              ]}
              renderItem={({ item }) => renderMatchCard(item, 0)}
              estimatedItemSize={300}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
            />
          </View>
        );
      case 'preferences':
        return renderPreferencesTab();
      case 'alerts':
        return renderAlertsTab();
      case 'insights':
        return renderInsightsTab();
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Smart Matching
          </Text>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => navigation.navigate('MatchingSettings' as never)}
          >
            <Icon name="cog" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {renderTabHeader()}
      </View>

      {renderContent()}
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
    paddingHorizontal: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  matchesContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  matchCard: {
    marginBottom: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  matchScore: {
    alignItems: 'center',
  },
  matchScoreText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  matchScoreLabel: {
    fontSize: 12,
  },
  matchQuality: {
    alignItems: 'center',
  },
  qualityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  qualityText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  matchContent: {
    padding: 16,
  },
  donationTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  donationDescription: {
    fontSize: 14,
    marginBottom: 12,
  },
  donationDetails: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  detailText: {
    fontSize: 12,
    marginLeft: 4,
  },
  donorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  donorAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  donorAvatarText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  donorDetails: {
    flex: 1,
  },
  donorName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  donorRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 4,
  },
  matchReasons: {
    marginBottom: 16,
  },
  reasonsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  reasonItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  reasonText: {
    fontSize: 12,
    marginLeft: 8,
  },
  matchActions: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  claimButton: {
    backgroundColor: '#4CAF50',
  },
  claimButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    marginLeft: 4,
  },
  saveButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  saveButtonText: {
    fontWeight: '600',
    marginLeft: 4,
  },
  likeButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  likeButtonText: {
    fontWeight: '600',
    marginLeft: 4,
  },
  preferencesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  preferenceChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  preferenceText: {
    fontSize: 14,
  },
  locationCard: {
    backgroundColor: '#F5F5F5',
    padding: 16,
    borderRadius: 12,
  },
  locationInput: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  input: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
  },
  distanceSlider: {
    alignItems: 'center',
  },
  distanceLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  timePreferences: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  timeText: {
    fontSize: 14,
  },
  alertsList: {
    gap: 12,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  alertPriority: {
    width: 4,
    height: 40,
    borderRadius: 2,
    marginRight: 12,
  },
  alertContent: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  alertDescription: {
    fontSize: 14,
  },
  alertAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  createAlertButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  createAlertText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  insightsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  insightCard: {
    width: (width - 80) / 3,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  insightValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  insightLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  suggestionsList: {
    gap: 12,
  },
  suggestionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  suggestionText: {
    fontSize: 14,
    marginLeft: 12,
    flex: 1,
  },
});

export default SmartMatchingScreen; 