'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  MatchingCard, 
  MatchingFilters, 
  MatchingPreferences, 
  MatchingInsights 
} from '@/components/matching';
import { useMatchingWeb } from '@/hooks/useMatchingWeb';
import { useToast } from '@/hooks/useToast';
import { 
  Search, 
  Filter, 
  Settings, 
  BarChart3, 
  RefreshCw, 
  Heart, 
  Bookmark,
  Star
} from 'lucide-react';
import { MatchingFilters as MatchingFiltersType, MatchingPreferences as MatchingPreferencesType } from '@/types/matching';

export default function MatchingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('matches');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode] = useState<'grid' | 'list'>('grid');

  const {
    matches,
    preferences,
    filters,
    savedMatches,
    likedMatches,
    insights,
    loading,
    error,
    getSmartMatches,
    getPersonalizedRecommendations,
    searchMatches,
    updatePreferences,
    likeMatch,
    unlikeMatch,
    saveMatch,
    unsaveMatch,
    trackInteraction,
    refreshMatches,
    isMatchLiked,
    isMatchSaved,
    setError
  } = useMatchingWeb();

  // Load initial matches
  useEffect(() => {
    getSmartMatches();
  }, [getSmartMatches]);

  // Handle search
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      await getSmartMatches();
      return;
    }

    const searchFilters: MatchingFiltersType = {
      ...filters,
      // Add search logic here - you might need to extend the API
    };
    
    await searchMatches(searchFilters);
  };

  // Handle filter changes
  const handleFiltersChange = async (newFilters: MatchingFiltersType) => {
    await searchMatches(newFilters);
  };

  // Handle preferences save
  const handlePreferencesSave = async (newPreferences: MatchingPreferencesType) => {
    try {
      await updatePreferences(newPreferences);
      toast({
        title: 'Success',
        description: 'Your matching preferences have been saved.',
        variant: 'default',
      });
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to save preferences. Please try again.',
        variant: 'destructive',
      });
    }
  };

  // Handle match actions
  const handleLike = async (donationId: string) => {
    try {
      if (isMatchLiked(donationId)) {
        await unlikeMatch(donationId);
        toast({
          title: 'Removed from likes',
          description: 'This match has been removed from your likes.',
        });
      } else {
        await likeMatch(donationId);
        toast({
          title: 'Added to likes',
          description: 'This match has been added to your likes.',
        });
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to update like status.',
        variant: 'destructive',
      });
    }
  };

  const handleSave = async (donationId: string) => {
    try {
      if (isMatchSaved(donationId)) {
        await unsaveMatch(donationId);
        toast({
          title: 'Removed from saved',
          description: 'This match has been removed from your saved items.',
        });
      } else {
        await saveMatch(donationId);
        toast({
          title: 'Saved match',
          description: 'This match has been saved for later.',
        });
      }
    } catch {
      toast({
        title: 'Error',
        description: 'Failed to save match.',
        variant: 'destructive',
      });
    }
  };

  const handleViewDetails = (donationId: string) => {
    trackInteraction(donationId, 'viewed');
    router.push(`/donations/${donationId}`);
  };

  const handleClaim = (donationId: string) => {
    trackInteraction(donationId, 'claimed');
    router.push(`/claims/create?donationId=${donationId}`);
  };

  // Clear error when component unmounts or error changes
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error, setError]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold">Smart Matching</h1>
            <p className="text-gray-600 mt-2">
              Discover personalized food donations that match your preferences
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={refreshMatches}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              onClick={() => getPersonalizedRecommendations()}
              disabled={loading}
              className="flex items-center gap-2"
            >
              <Star className="h-4 w-4" />
              Get Recommendations
            </Button>
          </div>
        </div>

        {/* Search and Sort */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search for specific foods, categories, or locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="pl-10"
            />
          </div>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="distance">Distance</SelectItem>
              <SelectItem value="time">Time Posted</SelectItem>
              <SelectItem value="quantity">Quantity</SelectItem>
              <SelectItem value="rating">Donor Rating</SelectItem>
              <SelectItem value="urgency">Urgency</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleSearch} disabled={loading}>
            Search
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Matches</p>
                  <p className="text-2xl font-bold">{matches.length}</p>
                </div>
                <Heart className="h-8 w-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Saved Matches</p>
                  <p className="text-2xl font-bold">{savedMatches.length}</p>
                </div>
                <Bookmark className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Liked Matches</p>
                  <p className="text-2xl font-bold">{likedMatches.length}</p>
                </div>
                <Heart className="h-8 w-8 text-pink-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Match Score</p>
                  <p className="text-2xl font-bold">
                    {matches.length > 0 
                      ? Math.round(matches.reduce((sum, match) => sum + match.relevanceScore, 0) / matches.length)
                      : 0}%
                  </p>
                </div>
                <Star className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800">{error}</p>
        </div>
      )}

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="matches" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Matches
          </TabsTrigger>
          <TabsTrigger value="filters" className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filters
          </TabsTrigger>
          <TabsTrigger value="preferences" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Preferences
          </TabsTrigger>
          <TabsTrigger value="insights" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Insights
          </TabsTrigger>
        </TabsList>

        {/* Matches Tab */}
        <TabsContent value="matches" className="space-y-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <RefreshCw className="h-8 w-8 animate-spin" />
              <span className="ml-2">Loading matches...</span>
            </div>
          ) : matches.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No matches found</h3>
                <p className="text-gray-600 mb-4">
                  Try adjusting your filters or preferences to find more matches.
                </p>
                <Button onClick={() => getSmartMatches()}>
                  Get Smart Matches
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}>
              {matches.map((match) => (
                <MatchingCard
                  key={match.donation.id}
                  donation={{
                    ...match.donation,
                    relevanceScore: match.relevanceScore,
                    matchQuality: match.matchQuality,
                    distance: match.distance,
                  }}
                  onLike={handleLike}
                  onSave={handleSave}
                  onView={handleViewDetails}
                  onClaim={handleClaim}
                  isLiked={isMatchLiked(match.donation.id)}
                  isSaved={isMatchSaved(match.donation.id)}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Filters Tab */}
        <TabsContent value="filters">
          <MatchingFilters
            filters={filters}
            onFiltersChange={handleFiltersChange}
            onReset={() => searchMatches({})}
            isLoading={loading}
          />
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences">
          <MatchingPreferences
            preferences={preferences}
            onPreferencesChange={setPreferences}
            onSave={handlePreferencesSave}
            isLoading={loading}
          />
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights">
          {insights ? (
            <MatchingInsights insights={insights} />
          ) : (
            <Card>
              <CardContent className="p-12 text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No insights available</h3>
                <p className="text-gray-600">
                  Insights will be available after you interact with some matches.
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
