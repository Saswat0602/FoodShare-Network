import { useState, useCallback } from 'react';
import matchingService from '../services/matchingService';

export const useMatchingWeb = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get matches for a donation
  const getDonationMatches = useCallback(async (donationId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.getDonationMatches(donationId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch matches.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Get matches for a user
  const getUserMatches = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.getUserMatches(userId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch user matches.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Create match
  const createMatch = useCallback(async (matchData: any) => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.createMatch(matchData);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to create match.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Accept match
  const acceptMatch = useCallback(async (matchId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.acceptMatch(matchId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to accept match.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Reject match
  const rejectMatch = useCallback(async (matchId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.rejectMatch(matchId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to reject match.';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get match suggestions
  const getMatchSuggestions = useCallback(async (userId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await matchingService.getSuggestions(userId);
      return response;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch suggestions.';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getDonationMatches,
    getUserMatches,
    createMatch,
    acceptMatch,
    rejectMatch,
    getMatchSuggestions,
    clearError: () => setError(null),
  };
}; 