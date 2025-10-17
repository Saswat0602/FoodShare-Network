"use client";

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { SearchResults } from '@/components/search/SearchResults';
import { GlobalSearchResult } from '@/services/globalSearchService';

export default function GlobalSearchPage() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      setQuery(q);
      setShowResults(true);
    }
  }, [searchParams]);


  const handleResultClick = (result: GlobalSearchResult) => {
    // Handle navigation to specific result pages
    console.log('Navigate to:', result);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Global Search</h1>
        <p className="text-muted-foreground">
          Search across donations, users, claims, and more
        </p>
      </div>

      {/* Search Input */}
      <div className="mb-8">
        <GlobalSearch
          placeholder="Search donations, users, claims..."
          onResultClick={handleResultClick}
        />
      </div>

      {/* Search Results */}
      {showResults && query && (
        <SearchResults
          query={query}
          onResultClick={handleResultClick}
        />
      )}

      {/* Empty State */}
      {!showResults && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">Start Searching</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            Use the search bar above to find donations, users, claims, and other content across the platform.
          </p>
        </div>
      )}
    </div>
  );
}
