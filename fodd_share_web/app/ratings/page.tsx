"use client"

import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { 
  Search, 
  Filter, 
  Star,
  MessageSquare,
  User,
  Package,
  Loader2,
  ThumbsUp,
  ThumbsDown
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { fetchRatings, setFilters, clearFilters } from "@/redux/slices/ratingsSlice"
import { useToast } from "@/hooks/useToastWeb"

const ratingFilters = [
  { value: 'all', label: 'All Ratings' },
  { value: 'donor_to_recipient', label: 'Donor Reviews' },
  { value: 'recipient_to_donor', label: 'Recipient Reviews' },
  { value: '5', label: '5 Stars' },
  { value: '4', label: '4+ Stars' },
  { value: '3', label: '3+ Stars' },
];

export default function RatingsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { ratings, filteredRatings, isLoading, error } = useSelector((state: RootState) => state.ratings);
  const { showToast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'lowest'>('newest');

  // Fetch ratings on component mount
  useEffect(() => {
    dispatch(fetchRatings({}));
  }, [dispatch]);

  // Handle search and filtering
  useEffect(() => {
    const filters: any = {};
    if (selectedFilter !== 'all') {
      if (['donor_to_recipient', 'recipient_to_donor'].includes(selectedFilter)) {
        filters.type = selectedFilter;
      } else if (['5', '4', '3'].includes(selectedFilter)) {
        filters.minRating = parseInt(selectedFilter);
      }
    }
    if (searchQuery) {
      filters.search = searchQuery;
    }
    dispatch(setFilters(filters));
  }, [searchQuery, selectedFilter, dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      showToast('error', error);
    }
  }, [error, showToast]);

  const handleFilterChange = (newFilter: string) => {
    setSelectedFilter(newFilter);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleSortChange = (newSort: 'newest' | 'highest' | 'lowest') => {
    setSortBy(newSort);
  };

  const sortedRatings = [...filteredRatings].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'highest':
        return b.rating - a.rating;
      case 'lowest':
        return a.rating - b.rating;
      default:
        return 0;
    }
  });

  const averageRating = ratings.length > 0 
    ? ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratings.length 
    : 0;

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating 
            ? 'text-yellow-400 fill-current' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (isLoading && ratings.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Loading ratings...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Ratings & Reviews</h1>
          <p className="text-gray-600 mt-2">Community feedback and ratings</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-gray-900">{ratings.length}</div>
            <div className="text-sm text-gray-600">Total Reviews</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="flex items-center justify-center gap-1 mb-2">
              {renderStars(Math.round(averageRating))}
            </div>
            <div className="text-2xl font-bold text-gray-900">{averageRating.toFixed(1)}</div>
            <div className="text-sm text-gray-600">Average Rating</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-green-600">
              {ratings.filter(r => r.rating >= 4).length}
            </div>
            <div className="text-sm text-gray-600">Positive Reviews</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-blue-600">
              {ratings.filter(r => r.type === 'recipient_to_donor').length}
            </div>
            <div className="text-sm text-gray-600">Donor Reviews</div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search ratings..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Rating Filter */}
          <div className="flex gap-2 flex-wrap">
            {ratingFilters.map((filter) => (
              <Button
                key={filter.value}
                variant={selectedFilter === filter.value ? "default" : "outline"}
                size="sm"
                onClick={() => handleFilterChange(filter.value)}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as 'newest' | 'highest' | 'lowest')}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="newest">Sort by Newest</option>
            <option value="highest">Sort by Highest</option>
            <option value="lowest">Sort by Lowest</option>
          </select>
        </div>
      </div>

      {/* Ratings List */}
      <div className="space-y-4">
        {sortedRatings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <MessageSquare className="w-12 h-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No ratings found</h3>
              <p className="text-gray-600 text-center mb-4">
                {searchQuery || selectedFilter !== 'all' 
                  ? "Try adjusting your search or filters"
                  : "No ratings have been submitted yet. Be the first to leave a review!"
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          sortedRatings.map((rating) => (
            <Card key={rating.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* User Info */}
                  <div className="flex items-start gap-3 flex-shrink-0">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-gray-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium text-gray-900">
                        {rating.rater?.name || 'Anonymous'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {rating.type === 'recipient_to_donor' ? 'Recipient' : 'Donor'}
                      </div>
                    </div>
                  </div>

                  {/* Rating Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        {/* Donation Info */}
                        <div className="flex items-center gap-2 mb-2">
                          <Package className="w-4 h-4 text-gray-400" />
                          <h3 className="font-medium text-gray-900 truncate">
                            {rating.donationTitle}
                          </h3>
                        </div>

                        {/* Rating Stars */}
                        <div className="flex items-center gap-2 mb-2">
                          <div className="flex items-center gap-1">
                            {renderStars(rating.rating)}
                          </div>
                          <span className="text-sm text-gray-600">
                            {rating.rating}/5
                          </span>
                          {rating.isVerified && (
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                              Verified
                            </span>
                          )}
                        </div>

                        {/* Rating Aspects */}
                        {rating.aspects && (
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
                            {Object.entries(rating.aspects).map(([aspect, score]) => (
                              <div key={aspect} className="text-xs">
                                <div className="text-gray-600 capitalize">{aspect}</div>
                                <div className="flex items-center gap-1">
                                  {renderStars(score)}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Comment */}
                        <p className="text-gray-700 text-sm leading-relaxed mb-3">
                          {rating.comment}
                        </p>

                        {/* Ratee Info */}
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <span>Reviewing:</span>
                          <span className="font-medium text-gray-900">
                            {rating.ratee?.name || 'Unknown'}
                          </span>
                        </div>
                      </div>

                      {/* Date */}
                      <div className="text-sm text-gray-500 flex-shrink-0">
                        {formatDate(rating.createdAt)}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Loading indicator for subsequent loads */}
      {isLoading && ratings.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}
    </div>
  )
}
