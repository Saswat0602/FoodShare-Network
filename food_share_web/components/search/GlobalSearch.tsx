"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Clock, TrendingUp, User, Package, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { globalSearchService, GlobalSearchResult } from '@/services/globalSearchService';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface GlobalSearchProps {
  className?: string;
  placeholder?: string;
  onResultClick?: (result: GlobalSearchResult) => void;
}

export function GlobalSearch({ 
  className, 
  placeholder = "Search donations, users, claims...",
  onResultClick 
}: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GlobalSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [popularSearches, setPopularSearches] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['donations', 'users', 'claims']);
  
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const loadPopularSearches = async () => {
    try {
      const popular = await globalSearchService.getPopularSearches();
      setPopularSearches(popular);
    } catch (error) {
      console.error('Failed to load popular searches:', error);
    }
  };

  const performSearch = useCallback(async () => {
    if (query.length < 2) return;

    setIsLoading(true);
    try {
      const response = await globalSearchService.search({
        query,
        types: selectedTypes,
        limit: 10
      });
      setResults(response.results);
    } catch (error) {
      console.error('Search failed:', error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, [query, selectedTypes]);

  // Load popular searches on mount
  useEffect(() => {
    loadPopularSearches();
  }, []);

  // Handle search with debounce
  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      return;
    }

    const timeoutId = setTimeout(() => {
      performSearch();
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, selectedTypes, performSearch]);

  const handleResultClick = (result: GlobalSearchResult) => {
    if (onResultClick) {
      onResultClick(result);
    } else {
      // Default navigation
      switch (result.type) {
        case 'donation':
          // Check if current user is the owner of this donation
          const currentUserId = typeof window !== 'undefined' ? 
            JSON.parse(localStorage.getItem('user') || '{}')?.id : null;
          const isOwner = currentUserId && (
            result.donor?.id === currentUserId || 
            result.donorId === currentUserId
          );
          
          if (isOwner) {
            // For owner's donations, go to edit page with donation data
            try {
              const donationDataParam = encodeURIComponent(JSON.stringify(result));
              const fullUrl = `/donations/${result.id}/edit?donationData=${donationDataParam}`;
              if (fullUrl.length > 2000) {
                router.push(`/donations/${result.id}/edit`);
              } else {
                router.push(fullUrl);
              }
            } catch {
              router.push(`/donations/${result.id}/edit`);
            }
          } else {
            // For non-owner donations, go to details page
            router.push(`/donations/${result.id}`);
          }
          break;
        case 'user':
          router.push(`/profile/${result.id}`);
          break;
        case 'claim':
          router.push(`/claims/${result.id}`);
          break;
      }
    }
    setShowDropdown(false);
    setQuery('');
  };

  const handleTypeToggle = (type: string) => {
    setSelectedTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'donation':
        return <Package className="w-4 h-4" />;
      case 'user':
        return <User className="w-4 h-4" />;
      case 'claim':
        return <FileText className="w-4 h-4" />;
      default:
        return <Search className="w-4 h-4" />;
    }
  };

  const getResultTitle = (result: GlobalSearchResult) => {
    switch (result.type) {
      case 'donation':
        return result.title || 'Untitled Donation';
      case 'user':
        return result.profile?.displayName || 
               `${result.profile?.firstName || ''} ${result.profile?.lastName || ''}`.trim() ||
               result.email ||
               'Unknown User';
      case 'claim':
        return result.donation?.title || 'Claim';
      default:
        return 'Unknown';
    }
  };

  const getResultSubtitle = (result: GlobalSearchResult) => {
    switch (result.type) {
      case 'donation':
        return `${result.quantity} ${result.unit} • ${result.category}`;
      case 'user':
        return result.profile?.organizationName || result.role || 'User';
      case 'claim':
        return `Status: ${result.status} • ${result.claimant?.profile?.displayName || 'Unknown'}`;
      default:
        return '';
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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.length > 0) {
      // Keep dropdown open to show results instead of navigating
      setShowDropdown(true);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={searchRef} className={cn("relative w-full", className)}>
      {/* Search Input */}
      <form onSubmit={handleSearchSubmit}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowDropdown(true)}
            className="pl-10 pr-10 h-12 text-base"
          />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQuery('');
              setResults([]);
              inputRef.current?.focus();
            }}
            className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
        </div>
      </form>

      {/* Search Types Filter */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50">
          <Card className="shadow-lg border">
            <CardContent className="p-4">
              {/* Type Filters */}
              <div className="flex gap-2 mb-4">
                {[
                  { key: 'donations', label: 'Donations', icon: Package },
                  { key: 'users', label: 'Users', icon: User },
                  { key: 'claims', label: 'Claims', icon: FileText }
                ].map(({ key, label, icon: Icon }) => (
                  <Button
                    key={key}
                    variant={selectedTypes.includes(key) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleTypeToggle(key)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="w-3 h-3" />
                    {label}
                  </Button>
                ))}
              </div>

              {/* Results */}
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  <span className="ml-2 text-muted-foreground">Searching...</span>
                </div>
              ) : results.length > 0 ? (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {results.map((result) => (
                    <div
                      key={`${result.type}-${result.id}`}
                      onClick={() => handleResultClick(result)}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 cursor-pointer transition-colors"
                    >
                      <div className="flex-shrink-0">
                        {result.type === 'user' && result.profile?.avatar ? (
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={result.profile.avatar} />
                            <AvatarFallback>
                              {getResultTitle(result).charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                            {getResultIcon(result.type)}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium text-sm truncate">
                            {getResultTitle(result)}
                          </h4>
                          <Badge variant="secondary" className="text-xs">
                            {result.type}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {getResultSubtitle(result)}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          <Clock className="w-3 h-3" />
                          {formatDate(result.createdAt)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : query.length >= 2 ? (
                <div className="text-center py-8">
                  <Search className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No results found for &quot;{query}&quot;</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Popular Searches */}
                  {popularSearches.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium text-muted-foreground">Popular Searches</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {popularSearches.slice(0, 6).map((term) => (
                          <Button
                            key={term}
                            variant="outline"
                            size="sm"
                            onClick={() => setQuery(term)}
                            className="text-xs"
                          >
                            {term}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
