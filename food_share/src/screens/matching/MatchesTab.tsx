import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TouchableOpacity, RefreshControl, Alert, TextInput, ActivityIndicator } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { useTheme } from '../../contexts/ThemeContext';
import { useMatching } from '../../hooks/useMatching';
import { useAuth } from '../../hooks/useAuth';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import MatchesTabStyles from './MatchesTabStyles';
import MatchCard from '../../components/matching/MatchCard';
import FilterModal from '../../components/matching/FilterModal';
import { MatchingFilters, MatchingResult, Match } from '../../types/matching';

const MatchesTab: React.FC = () => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const {
    loading,
    error,
    getSmartMatches,
    searchMatches,
    likeMatch,
    unlikeMatch,
    saveMatch,
    unsaveMatch,
    getPersonalizedRecommendations,
    clearError
  } = useMatching();

  const [matches, setMatches] = useState<Match[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isLoadingMatches, setIsLoadingMatches] = useState(false);
  const [filters, setFilters] = useState<MatchingFilters>({
    categories: [],
    maxDistance: 10,
    urgency: [],
    dietary: [],
    requiresRefrigeration: false,
    requiresTransport: false
  });

  // Load initial matches
  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = useCallback(async () => {
    setIsLoadingMatches(true);
    try {
      // Call the actual API to get personalized recommendations
      const recommendations = await getPersonalizedRecommendations();
      
      // Check if recommendations is valid array
      if (!recommendations || !Array.isArray(recommendations)) {
        console.warn('API returned invalid recommendations:', recommendations);
        setMatches([]);
        return;
      }
      
      // Convert PersonalizedRecommendation[] to Match[] format
      // Note: You may need to adjust this based on your actual API response structure
      const matches: Match[] = recommendations.map((rec, index) => ({
        id: rec.id,
        donation: {
          id: rec.id,
          title: rec.title,
          description: rec.description,
          category: rec.type === 'category' ? rec.title : 'Other',
          urgency: 'MEDIUM' // Default urgency, adjust based on your API
        },
        donor: {
          profile: {
            firstName: 'Donor', // You may need to get this from the API
            lastName: 'User',
            averageRating: 4.0 // Default rating, adjust based on your API
          }
        },
        relevanceScore: {
          score: rec.score,
          reasons: ['API recommendation']
        },
        matchQuality: rec.score >= 80 ? 'excellent' : 
                     rec.score >= 60 ? 'good' : 
                     rec.score >= 40 ? 'fair' : 'poor',
        distance: 2.0 // Default distance, adjust based on your API
      }));
      
      setMatches(matches);
    } catch (err) {
      console.error('Error loading matches:', err);
      // Set empty array on error instead of showing dummy data
      setMatches([]);
    } finally {
      setIsLoadingMatches(false);
    }
  }, [getPersonalizedRecommendations]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadMatches();
    } finally {
      setRefreshing(false);
    }
  }, [loadMatches]);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) {
      loadMatches();
      return;
    }

    try {
      // Clean up filters to avoid empty parameters
      const searchFilters: any = {};
      
      if (filters.categories.length > 0) {
        searchFilters.categories = filters.categories;
      }
      if (filters.urgency.length > 0) {
        searchFilters.urgency = filters.urgency;
      }
      if (filters.dietary.length > 0) {
        searchFilters.dietary = filters.dietary;
      }
      if (searchQuery.trim()) {
        searchFilters.searchQuery = searchQuery.trim();
      }
      searchFilters.maxDistance = Number(filters.maxDistance) || 10;
      
      // Add boolean filters
      if (filters.requiresRefrigeration !== undefined) {
        searchFilters.requiresRefrigeration = filters.requiresRefrigeration;
      }
      if (filters.requiresTransport !== undefined) {
        searchFilters.requiresTransport = filters.requiresTransport;
      }
      if (filters.verifiedDonorsOnly !== undefined) {
        searchFilters.verifiedDonorsOnly = filters.verifiedDonorsOnly;
      }
      
      // Call the actual search API
      const result = await searchMatches(searchFilters);
      
      // Check if result is valid
      if (!result) {
        console.warn('Search API returned invalid result:', result);
        setMatches([]);
        return;
      }
      
      // Convert search results to Match[] format
      // Note: Adjust this based on your actual API response structure
      const searchResults: Match[] = Array.isArray(result) ? result.map((item: any) => ({
        id: item.id || item.match?.id || item.donation?.id,
        donation: {
          id: item.match?.donation?.id || item.donation?.id || item.id,
          title: item.match?.donation?.title || item.donation?.title || item.title || 'Unknown',
          description: item.match?.donation?.description || item.donation?.description || item.description || '',
          category: item.match?.donation?.category || item.donation?.category || item.category || 'Other',
          urgency: item.match?.donation?.urgency || item.donation?.urgency || item.urgency || 'MEDIUM'
        },
        donor: {
          profile: {
            firstName: item.match?.donor?.profile?.firstName || item.donor?.profile?.firstName || item.donor?.firstName || 'Donor',
            lastName: item.match?.donor?.profile?.lastName || item.donor?.profile?.lastName || item.donor?.lastName || 'User',
            averageRating: item.match?.donor?.profile?.averageRating || item.donor?.profile?.averageRating || item.donor?.rating || 4.0
          }
        },
        relevanceScore: {
          score: item.relevanceScore?.score || item.score || 50,
          reasons: item.relevanceScore?.reasons || ['Search result']
        },
        matchQuality: item.matchQuality || (item.score >= 80 ? 'excellent' : 
                     item.score >= 60 ? 'good' : 
                     item.score >= 40 ? 'fair' : 'poor'),
        distance: item.distance || 2.0
      })) : [];
      
      setMatches(searchResults);
    } catch (err) {
      console.error('Search error:', err);
      Alert.alert('Error', 'Failed to search matches');
    }
  }, [searchQuery, filters, searchMatches, loadMatches]);

  const handleLike = useCallback(async (donationId: string) => {
    try {
      await likeMatch(donationId);
      // Update local state to reflect the like
      setMatches(prevMatches => 
        prevMatches.map(match => 
          match.donation.id === donationId 
            ? { ...match, isLiked: true }
            : match
        )
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to like match');
    }
  }, [likeMatch]);

  const handleUnlike = useCallback(async (donationId: string) => {
    try {
      await unlikeMatch(donationId);
      // Update local state to reflect the unlike
      setMatches(prevMatches => 
        prevMatches.map(match => 
          match.donation.id === donationId 
            ? { ...match, isLiked: false }
            : match
        )
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to unlike match');
    }
  }, [unlikeMatch]);

  const handleSave = useCallback(async (donationId: string) => {
    try {
      await saveMatch(donationId);
      // Update local state to reflect the save
      setMatches(prevMatches => 
        prevMatches.map(match => 
          match.donation.id === donationId 
            ? { ...match, isSaved: true }
            : match
        )
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to save match');
    }
  }, [saveMatch]);

  const handleUnsave = useCallback(async (donationId: string) => {
    try {
      await unsaveMatch(donationId);
      // Update local state to reflect the unsave
      setMatches(prevMatches => 
        prevMatches.map(match => 
          match.donation.id === donationId 
            ? { ...match, isSaved: false }
            : match
        )
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to unsave match');
    }
  }, [unsaveMatch]);

  const applyFilters = useCallback(async (newFilters: MatchingFilters) => {
    setFilters(newFilters);
    setShowFilters(false);
    
    try {
      // Clean up filters to avoid empty parameters
      const cleanFilters: any = {};
      
      if (newFilters.categories.length > 0) {
        cleanFilters.categories = newFilters.categories;
      }
      if (newFilters.urgency.length > 0) {
        cleanFilters.urgency = newFilters.urgency;
      }
      if (newFilters.dietary.length > 0) {
        cleanFilters.dietary = newFilters.dietary;
      }
      if (searchQuery.trim()) {
        cleanFilters.searchQuery = searchQuery.trim();
      }
      cleanFilters.maxDistance = Number(newFilters.maxDistance) || 10;
      
      // Add boolean filters
      if (newFilters.requiresRefrigeration !== undefined) {
        cleanFilters.requiresRefrigeration = newFilters.requiresRefrigeration;
      }
      if (newFilters.requiresTransport !== undefined) {
        cleanFilters.requiresTransport = newFilters.requiresTransport;
      }
      if (newFilters.verifiedDonorsOnly !== undefined) {
        cleanFilters.verifiedDonorsOnly = newFilters.verifiedDonorsOnly;
      }
      
      // Call the actual search API with filters
      const result = await searchMatches(cleanFilters);
      
      // Check if result is valid
      if (!result) {
        console.warn('Filter API returned invalid result:', result);
        setMatches([]);
        return;
      }
      
      // Convert search results to Match[] format
      const filteredResults: Match[] = Array.isArray(result) ? result.map((item: any) => ({
        id: item.id || item.match?.id || item.donation?.id,
        donation: {
          id: item.match?.donation?.id || item.donation?.id || item.id,
          title: item.match?.donation?.title || item.donation?.title || item.title || 'Unknown',
          description: item.match?.donation?.description || item.donation?.description || item.description || '',
          category: item.match?.donation?.category || item.donation?.category || item.category || 'Other',
          urgency: item.match?.donation?.urgency || item.donation?.urgency || item.urgency || 'MEDIUM'
        },
        donor: {
          profile: {
            firstName: item.match?.donor?.profile?.firstName || item.donor?.profile?.firstName || item.donor?.firstName || 'Donor',
            lastName: item.match?.donor?.profile?.lastName || item.donor?.profile?.lastName || item.donor?.lastName || 'User',
            averageRating: item.match?.donor?.profile?.averageRating || item.donor?.profile?.averageRating || item.donor?.rating || 4.0
          }
        },
        relevanceScore: {
          score: item.relevanceScore?.score || item.score || 50,
          reasons: item.relevanceScore?.reasons || ['Filtered result']
        },
        matchQuality: item.matchQuality || (item.score >= 80 ? 'excellent' : 
                     item.score >= 60 ? 'good' : 
                     item.score >= 40 ? 'fair' : 'poor'),
        distance: item.distance || 2.0
      })) : [];
      
      setMatches(filteredResults);
    } catch (err) {
      console.error('Filter error:', err);
      Alert.alert('Error', 'Failed to apply filters');
    }
  }, [searchMatches]);

  const renderMatchCard = useCallback(({ item }: { item: Match }) => (
    <MatchCard
      match={item as Match & { isLiked?: boolean; isSaved?: boolean }}
      onLike={() => handleLike(item.donation.id)}
      onUnlike={() => handleUnlike(item.donation.id)}
      onSave={() => handleSave(item.donation.id)}
      onUnsave={() => handleUnsave(item.donation.id)}
      onClaim={() => {
        // Navigate to claim screen
        console.log('Claim donation:', item.donation.id);
      }}
    />
  ), [handleLike, handleUnlike, handleSave, handleUnsave]);

  if (isLoadingMatches && matches.length === 0) {
    return (
      <View style={[MatchesTabStyles.errorContainer, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[MatchesTabStyles.errorText, { color: theme.colors.textSecondary, marginTop: 16 }]}>
          Loading matches from API...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[MatchesTabStyles.errorContainer, { backgroundColor: theme.colors.background }]}>
        <MaterialCommunityIcons name="alert-circle" size={48} color={theme.colors.error} />
        <Text style={[MatchesTabStyles.errorText, { color: theme.colors.error }]}>
          {error}
        </Text>
        <TouchableOpacity
          style={[MatchesTabStyles.retryButton, { backgroundColor: theme.colors.primary }]}
          onPress={loadMatches}
        >
          <Text style={MatchesTabStyles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[MatchesTabStyles.container, { backgroundColor: theme.colors.background }]}>
      {/* Search Bar */}
      <View style={[MatchesTabStyles.searchContainer, { backgroundColor: theme.colors.surface }]}>
        <MaterialCommunityIcons name="magnify" size={20} color={theme.colors.textSecondary} />
        <TextInput
          style={[MatchesTabStyles.searchInput, { color: theme.colors.textPrimary }]}
          placeholder="Search matches..."
          placeholderTextColor={theme.colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity onPress={() => setShowFilters(true)}>
          <MaterialCommunityIcons name="filter-variant" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Matches List */}
      <FlashList
        data={matches}
        renderItem={renderMatchCard}
        estimatedItemSize={300}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={MatchesTabStyles.emptyContainer}>
            <MaterialCommunityIcons name="food" size={64} color={theme.colors.textSecondary} />
            <Text style={[MatchesTabStyles.emptyText, { color: theme.colors.textSecondary }]}>
              No matches found
            </Text>
            <Text style={[MatchesTabStyles.emptySubtext, { color: theme.colors.textSecondary }]}>
              Try adjusting your filters or check back later
            </Text>
          </View>
        }
      />

      {/* Filter Modal */}
      <FilterModal
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={applyFilters}
        filters={filters}
      />
    </View>
  );
};

export default MatchesTab;