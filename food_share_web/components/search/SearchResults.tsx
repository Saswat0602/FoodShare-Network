"use client";

import { useState, useEffect, useCallback } from 'react';
import { Search, Package, User, FileText, MapPin, Clock, Star, Heart } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { globalSearchService, GlobalSearchResult, GlobalSearchResponse } from '@/services/globalSearchService';
import { useRouter } from 'next/navigation';

interface SearchResultsProps {
  query: string;
  initialResults?: GlobalSearchResponse;
  onResultClick?: (result: GlobalSearchResult) => void;
}

export function SearchResults({ query, initialResults, onResultClick }: SearchResultsProps) {
  const [results, setResults] = useState<GlobalSearchResponse | null>(initialResults || null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [page, setPage] = useState(1);
  const router = useRouter();

  const performSearch = useCallback(async () => {
    setIsLoading(true);
    try {
      const types = selectedType === 'all' ? ['donations', 'users', 'claims'] : [selectedType];
      const response = await globalSearchService.search({
        query,
        types,
        page,
        limit: 20
      });
      setResults(response);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, [query, selectedType, page]);

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query, selectedType, page, performSearch]);

  const handleResultClick = (result: GlobalSearchResult) => {
    if (onResultClick) {
      onResultClick(result);
    } else {
      switch (result.type) {
        case 'donation':
          router.push(`/donations/${result.id}`);
          break;
        case 'user':
          router.push(`/profile/${result.id}`);
          break;
        case 'claim':
          router.push(`/claims/${result.id}`);
          break;
      }
    }
  };


  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-400';
      case 'pending':
        return 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-400';
      case 'completed':
        return 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-400';
      case 'cancelled':
        return 'bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-400';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  const renderDonationResult = (result: GlobalSearchResult) => (
    <Card key={`${result.type}-${result.id}`} className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex gap-4">
          {/* Image */}
          <div className="w-20 h-20 bg-muted rounded-lg flex-shrink-0 flex items-center justify-center relative overflow-hidden">
            {result.image ? (
              <img
                src={result.image}
                alt={result.title || 'Donation'}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <Package className="w-8 h-8 text-muted-foreground" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-foreground truncate">
                  {result.title}
                </h3>
                <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                  {result.description}
                </p>
                
                {/* Details */}
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Package className="w-3 h-3" />
                    <span>{result.quantity} {result.unit}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    <span>{result.address?.city || 'Location not specified'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{formatDate(result.createdAt)}</span>
                  </div>
                </div>

                {/* Donor Info */}
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-sm text-muted-foreground">Donor:</span>
                  <span className="text-sm font-medium text-foreground">
                    {result.donor?.profile?.displayName || 
                     `${result.donor?.profile?.firstName || ''} ${result.donor?.profile?.lastName || ''}`.trim() ||
                     'Anonymous'}
                  </span>
                </div>
              </div>

              {/* Status and Actions */}
              <div className="flex flex-col items-end gap-2">
                <Badge className={getStatusColor(result.status || '')}>
                  {result.status}
                </Badge>
                <Button size="sm" onClick={() => handleResultClick(result)}>
                  View Details
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderUserResult = (result: GlobalSearchResult) => (
    <Card key={`${result.type}-${result.id}`} className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex gap-4">
          {/* Avatar */}
          <Avatar className="w-16 h-16">
            <AvatarImage src={result.profile?.avatar} />
            <AvatarFallback className="text-lg">
              {result.profile?.displayName?.charAt(0) || 
               result.profile?.firstName?.charAt(0) || 
               result.email?.charAt(0) || 'U'}
            </AvatarFallback>
          </Avatar>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-foreground">
                  {result.profile?.displayName || 
                   `${result.profile?.firstName || ''} ${result.profile?.lastName || ''}`.trim() ||
                   result.email}
                </h3>
                <p className="text-muted-foreground text-sm mt-1">
                  {result.profile?.organizationName || result.role || 'User'}
                </p>
                
                {result.profile?.bio && (
                  <p className="text-muted-foreground text-sm mt-2 line-clamp-2">
                    {result.profile.bio}
                  </p>
                )}

                {/* Stats */}
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  {result.profile?.totalDonations && (
                    <div className="flex items-center gap-1">
                      <Heart className="w-3 h-3" />
                      <span>{result.profile.totalDonations} donations</span>
                    </div>
                  )}
                  {result.profile?.averageRating && (
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      <span>{result.profile.averageRating.toFixed(1)} rating</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>Joined {formatDate(result.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col items-end gap-2">
                {result.isVerified && (
                  <Badge variant="secondary" className="bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-400">
                    Verified
                  </Badge>
                )}
                <Button size="sm" onClick={() => handleResultClick(result)}>
                  View Profile
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderClaimResult = (result: GlobalSearchResult) => (
    <Card key={`${result.type}-${result.id}`} className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex gap-4">
          {/* Icon */}
          <div className="w-16 h-16 bg-muted rounded-lg flex-shrink-0 flex items-center justify-center">
            <FileText className="w-8 h-8 text-muted-foreground" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-foreground">
                  Claim for {result.donation?.title || 'Donation'}
                </h3>
                <p className="text-muted-foreground text-sm mt-1">
                  {result.message || 'No message provided'}
                </p>
                
                {/* Details */}
                <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    <span>Claimant: {result.claimant?.profile?.displayName || 'Unknown'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Package className="w-3 h-3" />
                    <span>{result.donation?.quantity} {result.donation?.unit}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{formatDate(result.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Status and Actions */}
              <div className="flex flex-col items-end gap-2">
                <Badge className={getStatusColor(result.status || '')}>
                  {result.status}
                </Badge>
                <Button size="sm" onClick={() => handleResultClick(result)}>
                  View Claim
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const groupedResults = results?.results.reduce((acc, result) => {
    if (!acc[result.type]) acc[result.type] = [];
    acc[result.type].push(result);
    return acc;
  }, {} as Record<string, GlobalSearchResult[]>) || {};

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-2 text-muted-foreground">Searching...</span>
      </div>
    );
  }

  if (!results || results.results.length === 0) {
    return (
      <div className="text-center py-12">
        <Search className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">No results found</h3>
        <p className="text-muted-foreground">
          No results found for &quot;{query}&quot;. Try adjusting your search terms.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Search Results for &quot;{query}&quot;
          </h2>
          <p className="text-muted-foreground">
            {results.totalResults} result{results.totalResults !== 1 ? 's' : ''} found
          </p>
        </div>
      </div>

      {/* Type Filter */}
      <Tabs value={selectedType} onValueChange={setSelectedType}>
        <TabsList>
          <TabsTrigger value="all">All ({results.totalResults})</TabsTrigger>
          {groupedResults.donation && (
            <TabsTrigger value="donation">
              Donations ({groupedResults.donation.length})
            </TabsTrigger>
          )}
          {groupedResults.user && (
            <TabsTrigger value="user">
              Users ({groupedResults.user.length})
            </TabsTrigger>
          )}
          {groupedResults.claim && (
            <TabsTrigger value="claim">
              Claims ({groupedResults.claim.length})
            </TabsTrigger>
          )}
        </TabsList>

        {/* Results */}
        <div className="mt-6 space-y-4">
          {selectedType === 'all' ? (
            <>
              {groupedResults.donation?.map(renderDonationResult)}
              {groupedResults.user?.map(renderUserResult)}
              {groupedResults.claim?.map(renderClaimResult)}
            </>
          ) : (
            groupedResults[selectedType]?.map((result) => {
              switch (result.type) {
                case 'donation':
                  return renderDonationResult(result);
                case 'user':
                  return renderUserResult(result);
                case 'claim':
                  return renderClaimResult(result);
                default:
                  return null;
              }
            })
          )}
        </div>
      </Tabs>

      {/* Pagination */}
      {results.pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {results.pagination.totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setPage(p => Math.min(results.pagination.totalPages, p + 1))}
            disabled={page === results.pagination.totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
