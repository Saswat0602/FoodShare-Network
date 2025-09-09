import { useState, useEffect, useCallback } from 'react';
import { matchingService } from '@/services/matchingService';
import { 
  MatchingPreferences, 
  MatchingFilters, 
  SmartMatch, 
  MatchLike, 
  SavedMatch, 
  MatchFeedback,
  MatchingInsights,
  AvailabilityAlert 
} from '@/types/matching';

export const useMatchingWeb = () => {
  const [matches, setMatches] = useState<SmartMatch[]>([]);
  const [preferences, setPreferences] = useState<MatchingPreferences>({});
  const [filters, setFilters] = useState<MatchingFilters>({});
  const [savedMatches, setSavedMatches] = useState<SavedMatch[]>([]);
  const [likedMatches, setLikedMatches] = useState<MatchLike[]>([]);
  const [insights, setInsights] = useState<MatchingInsights | null>(null);
  const [alerts, setAlerts] = useState<AvailabilityAlert[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadPreferences(),
        loadSavedMatches(),
        loadLikedMatches(),
        loadInsights(),
        loadAlerts()
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load matching data');
    } finally {
      setLoading(false);
    }
  };

  // Preferences Management
  const loadPreferences = useCallback(async () => {
    try {
      const response = await matchingService.getMatchingPreferences();
      if (response.success && response.data) {
        setPreferences(response.data);
      }
    } catch (err) {
      console.error('Error loading preferences:', err);
    }
  }, []);

  const updatePreferences = useCallback(async (newPreferences: MatchingPreferences) => {
    try {
      setLoading(true);
      const response = await matchingService.updateMatchingPreferences(newPreferences);
      if (response.success && response.data) {
        setPreferences(response.data);
        // Refresh matches with new preferences
        await getSmartMatches(newPreferences);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update preferences');
    } finally {
      setLoading(false);
    }
  }, []);

  // Smart Matching
  const getSmartMatches = useCallback(async (customPreferences?: MatchingPreferences) => {
    try {
      setLoading(true);
      setError(null);
      const prefs = customPreferences || preferences;
      const response = await matchingService.getSmartMatches(prefs);
      if (response.success && response.data) {
        setMatches(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get smart matches');
    } finally {
      setLoading(false);
    }
  }, [preferences]);

  const getPersonalizedRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await matchingService.getPersonalizedRecommendations();
      if (response.success && response.data) {
        setMatches(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to get recommendations');
    } finally {
      setLoading(false);
    }
  }, []);

  // Search and Filter
  const searchMatches = useCallback(async (searchFilters: MatchingFilters) => {
    try {
      setLoading(true);
      setError(null);
      setFilters(searchFilters);
      const response = await matchingService.searchMatches(searchFilters);
      if (response.success && response.data) {
        setMatches(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search matches');
    } finally {
      setLoading(false);
    }
  }, []);

  // Match Actions
  const likeMatch = useCallback(async (donationId: string) => {
    try {
      const response = await matchingService.likeMatch(donationId);
      if (response.success) {
        // Add to liked matches
        setLikedMatches(prev => [...prev, response.data!]);
        // Update match in the list
        setMatches(prev => prev.map(match => 
          match.donation.id === donationId 
            ? { ...match, isLiked: true }
            : match
        ));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to like match');
    }
  }, []);

  const unlikeMatch = useCallback(async (donationId: string) => {
    try {
      const response = await matchingService.unlikeMatch(donationId);
      if (response.success) {
        // Remove from liked matches
        setLikedMatches(prev => prev.filter(like => like.donationId !== donationId));
        // Update match in the list
        setMatches(prev => prev.map(match => 
          match.donation.id === donationId 
            ? { ...match, isLiked: false }
            : match
        ));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unlike match');
    }
  }, []);

  const saveMatch = useCallback(async (donationId: string, notes?: string, priority: 'low' | 'normal' | 'high' = 'normal') => {
    try {
      const response = await matchingService.saveMatch(donationId, notes, priority);
      if (response.success) {
        // Add to saved matches
        setSavedMatches(prev => [...prev, response.data!]);
        // Update match in the list
        setMatches(prev => prev.map(match => 
          match.donation.id === donationId 
            ? { ...match, isSaved: true }
            : match
        ));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save match');
    }
  }, []);

  const unsaveMatch = useCallback(async (donationId: string) => {
    try {
      const response = await matchingService.unsaveMatch(donationId);
      if (response.success) {
        // Remove from saved matches
        setSavedMatches(prev => prev.filter(saved => saved.donationId !== donationId));
        // Update match in the list
        setMatches(prev => prev.map(match => 
          match.donation.id === donationId 
            ? { ...match, isSaved: false }
            : match
        ));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to unsave match');
    }
  }, []);

  // Saved and Liked Matches
  const loadSavedMatches = useCallback(async () => {
    try {
      const response = await matchingService.getSavedMatches();
      if (response.success && response.data) {
        setSavedMatches(response.data);
      }
    } catch (err) {
      console.error('Error loading saved matches:', err);
    }
  }, []);

  const loadLikedMatches = useCallback(async () => {
    try {
      const response = await matchingService.getLikedMatches();
      if (response.success && response.data) {
        setLikedMatches(response.data);
      }
    } catch (err) {
      console.error('Error loading liked matches:', err);
    }
  }, []);

  // Feedback
  const submitFeedback = useCallback(async (
    donationId: string,
    rating: number,
    feedback?: string,
    categories: string[] = [],
    helpful?: boolean
  ) => {
    try {
      const response = await matchingService.submitMatchFeedback(
        donationId,
        rating,
        feedback,
        categories,
        helpful
      );
      if (response.success) {
        // Refresh insights after feedback
        await loadInsights();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit feedback');
    }
  }, []);

  // Insights and Analytics
  const loadInsights = useCallback(async () => {
    try {
      const response = await matchingService.getMatchingInsights();
      if (response.success && response.data) {
        setInsights(response.data);
      }
    } catch (err) {
      console.error('Error loading insights:', err);
    }
  }, []);

  // Availability Alerts
  const loadAlerts = useCallback(async () => {
    try {
      const response = await matchingService.getAvailabilityAlerts();
      if (response.success && response.data) {
        setAlerts(response.data);
      }
    } catch (err) {
      console.error('Error loading alerts:', err);
    }
  }, []);

  const createAlert = useCallback(async (alert: Partial<AvailabilityAlert>) => {
    try {
      const response = await matchingService.createAvailabilityAlert(alert);
      if (response.success) {
        setAlerts(prev => [...prev, response.data!]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create alert');
    }
  }, []);

  const updateAlert = useCallback(async (alertId: string, alert: Partial<AvailabilityAlert>) => {
    try {
      const response = await matchingService.updateAvailabilityAlert(alertId, alert);
      if (response.success) {
        setAlerts(prev => prev.map(a => a.id === alertId ? response.data! : a));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update alert');
    }
  }, []);

  const deleteAlert = useCallback(async (alertId: string) => {
    try {
      const response = await matchingService.deleteAvailabilityAlert(alertId);
      if (response.success) {
        setAlerts(prev => prev.filter(a => a.id !== alertId));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete alert');
    }
  }, []);

  // Interaction Tracking
  const trackInteraction = useCallback(async (
    donationId: string,
    interactionType: 'viewed' | 'liked' | 'saved' | 'claimed' | 'shared',
    metadata?: Record<string, any>
  ) => {
    try {
      await matchingService.trackInteraction(donationId, interactionType, metadata);
    } catch (err) {
      console.error('Error tracking interaction:', err);
    }
  }, []);

  // Utility Functions
  const refreshMatches = useCallback(async () => {
    try {
      setLoading(true);
      const response = await matchingService.refreshMatches();
      if (response.success && response.data) {
        setMatches(response.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to refresh matches');
    } finally {
      setLoading(false);
    }
  }, []);

  const clearHistory = useCallback(async () => {
    try {
      const response = await matchingService.clearMatchingHistory();
      if (response.success) {
        setMatches([]);
        setSavedMatches([]);
        setLikedMatches([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to clear history');
    }
  }, []);

  // Helper functions
  const isMatchLiked = useCallback((donationId: string) => {
    return likedMatches.some(like => like.donationId === donationId);
  }, [likedMatches]);

  const isMatchSaved = useCallback((donationId: string) => {
    return savedMatches.some(saved => saved.donationId === donationId);
  }, [savedMatches]);

  const getSavedMatch = useCallback((donationId: string) => {
    return savedMatches.find(saved => saved.donationId === donationId);
  }, [savedMatches]);

  return {
    // State
    matches,
    preferences,
    filters,
    savedMatches,
    likedMatches,
    insights,
    alerts,
    loading,
    error,

    // Actions
    getSmartMatches,
    getPersonalizedRecommendations,
    searchMatches,
    updatePreferences,
    likeMatch,
    unlikeMatch,
    saveMatch,
    unsaveMatch,
    submitFeedback,
    createAlert,
    updateAlert,
    deleteAlert,
    trackInteraction,
    refreshMatches,
    clearHistory,

    // Helpers
    isMatchLiked,
    isMatchSaved,
    getSavedMatch,

    // Setters
    setError,
    setLoading,
    setPreferences,
  };
};