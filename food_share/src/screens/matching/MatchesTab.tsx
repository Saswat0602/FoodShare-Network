import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { FlashList } from '@shopify/flash-list';
import { MatchesTabStyles } from './SmartMatchingScreenStyles';

interface Match {
  id: string;
  donation: {
    id: string;
    title: string;
    description: string;
    category: string;
    urgency: string;
  };
  donor: {
    profile: { 
      firstName: string; 
      lastName: string; 
      averageRating: number;
    };
  };
  relevanceScore: { 
    score: number; 
    reasons: string[];
  };
  matchQuality: 'excellent' | 'good' | 'fair' | 'poor';
  distance: number;
}

const MatchesTab: React.FC = () => {
  const { theme } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Refresh matching data
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const renderMatchCard = (match: Match) => (
    <View style={MatchesTabStyles.matchCard}>
      <View style={MatchesTabStyles.matchHeader}>
        <View style={MatchesTabStyles.matchScore}>
          <Text style={[MatchesTabStyles.matchScoreText, { color: theme.colors.primary }]}>
            {match.relevanceScore.score}%
          </Text>
          <Text style={[MatchesTabStyles.matchScoreLabel, { color: theme.colors.textSecondary }]}>
            Match
          </Text>
        </View>
        <View style={MatchesTabStyles.matchQuality}>
          <View style={[
            MatchesTabStyles.qualityBadge,
            { backgroundColor: match.matchQuality === 'excellent' ? '#4CAF50' : 
                         match.matchQuality === 'good' ? '#8BC34A' :
                         match.matchQuality === 'fair' ? '#FF9800' : '#F44336' }
          ]}>
            <Text style={MatchesTabStyles.qualityText}>{match.matchQuality}</Text>
          </View>
        </View>
      </View>

      <View style={MatchesTabStyles.matchContent}>
        <Text style={[MatchesTabStyles.donationTitle, { color: theme.colors.textPrimary }]}>
          {match.donation.title}
        </Text>
        <Text style={[MatchesTabStyles.donationDescription, { color: theme.colors.textSecondary }]}>
          {match.donation.description}
        </Text>

        <View style={MatchesTabStyles.donationDetails}>
          <View style={MatchesTabStyles.detailItem}>
            <Icon name="tag" size={16} color={theme.colors.textSecondary} />
            <Text style={[MatchesTabStyles.detailText, { color: theme.colors.textSecondary }]}>
              {match.donation.category}
            </Text>
          </View>
          <View style={MatchesTabStyles.detailItem}>
            <Icon name="clock" size={16} color={theme.colors.textSecondary} />
            <Text style={[MatchesTabStyles.detailText, { color: theme.colors.textSecondary }]}>
              {match.donation.urgency}
            </Text>
          </View>
          <View style={MatchesTabStyles.detailItem}>
            <Icon name="map-marker" size={16} color={theme.colors.textSecondary} />
            <Text style={[MatchesTabStyles.detailText, { color: theme.colors.textSecondary }]}>
              {match.distance ? `${match.distance.toFixed(1)} km` : 'Nearby'}
            </Text>
          </View>
        </View>

        <View style={MatchesTabStyles.donorInfo}>
          <View style={[MatchesTabStyles.donorAvatar, { backgroundColor: theme.colors.primary + '20' }]}>
            <Text style={[MatchesTabStyles.donorAvatarText, { color: theme.colors.primary }]}>
              {match.donor.profile?.firstName?.[0] || 'D'}
            </Text>
          </View>
          <View style={MatchesTabStyles.donorDetails}>
            <Text style={[MatchesTabStyles.donorName, { color: theme.colors.textPrimary }]}>
              {match.donor.profile?.firstName} {match.donor.profile?.lastName}
            </Text>
            <View style={MatchesTabStyles.donorRating}>
              <Icon name="star" size={14} color="#FFD700" />
              <Text style={[MatchesTabStyles.ratingText, { color: theme.colors.textSecondary }]}>
                {match.donor.profile?.averageRating?.toFixed(1) || '4.5'}
              </Text>
            </View>
          </View>
        </View>

        <View style={MatchesTabStyles.matchReasons}>
          {match.relevanceScore.reasons.map((reason: string, idx: number) => (
            <View key={idx} style={MatchesTabStyles.reasonItem}>
              <Icon name="check-circle" size={14} color={theme.colors.primary} />
              <Text style={[MatchesTabStyles.reasonText, { color: theme.colors.textSecondary }]}>
                {reason}
              </Text>
            </View>
          ))}
        </View>

        <View style={MatchesTabStyles.matchActions}>
          <TouchableOpacity style={[MatchesTabStyles.actionButton, { backgroundColor: theme.colors.primary }]}>
            <Text style={[MatchesTabStyles.actionButtonText, { color: theme.colors.onPrimary }]}>
              Claim Donation
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={[MatchesTabStyles.actionButton, { backgroundColor: 'transparent', borderColor: theme.colors.primary }]}>
            <Text style={[MatchesTabStyles.actionButtonText, { color: theme.colors.primary }]}>
              View Details
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const mockMatches: Match[] = [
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
  ];

  return (
    <View style={MatchesTabStyles.container}>
      {/* Search Bar */}
      <View style={[MatchesTabStyles.searchContainer, { marginTop: 16 }]}>
        <Icon name="magnify" size={20} color={theme.colors.textSecondary} />
        <TextInput
          style={[MatchesTabStyles.searchInput, { color: theme.colors.textPrimary }]}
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
        data={mockMatches}
        renderItem={({ item }) => renderMatchCard(item)}
        estimatedItemSize={300}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      />
    </View>
  );
};

export default MatchesTab;
