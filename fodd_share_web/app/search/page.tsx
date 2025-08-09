"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { useDispatch, useSelector } from "react-redux"
import { 
  Search, 
  MapPin, 
  Clock, 
  Package,
  Star,
  X,
  Loader2,
  Filter
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { searchDonations } from "@/redux/slices/donationsSlice"
import { useToast } from "@/hooks/useToast"
import { SearchPageSkeleton } from "@/components/loader"
import type { DonationFilters, FoodCategory } from "@/types/donations"

const categoryFilters = [
  { value: 'all', label: 'All Categories' },
  { value: 'vegetables', label: 'Vegetables' },
  { value: 'fruits', label: 'Fruits' },
  { value: 'bread', label: 'Bread & Pastries' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'canned', label: 'Canned Goods' },
  { value: 'pantry', label: 'Pantry Items' },
  { value: 'meat', label: 'Meat & Fish' },
  { value: 'frozen', label: 'Frozen Foods' },
  { value: 'other', label: 'Other' },
];

const distanceFilters = [
  { value: 'all', label: 'Any Distance' },
  { value: '1', label: 'Within 1 mile' },
  { value: '5', label: 'Within 5 miles' },
  { value: '10', label: 'Within 10 miles' },
  { value: '25', label: 'Within 25 miles' },
];

export default function SearchPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { donations, isLoading, error } = useSelector((state: RootState) => state.donations);
  const { showToast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [distanceFilter, setDistanceFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'distance' | 'date' | 'rating'>('relevance');
  const [showFilters, setShowFilters] = useState(false);

  // Handle search and filtering
  useEffect(() => {
    const filters: DonationFilters = {};
    if (searchQuery) {
      filters.search = searchQuery;
    }
    if (categoryFilter !== 'all') {
      filters.categories = [categoryFilter as FoodCategory]; // Convert to array
    }
    if (distanceFilter !== 'all') {
      filters.distance = parseInt(distanceFilter);
    }
    if (sortBy !== 'relevance') {
      // Map sortBy values to DonationFilters sortBy values
      switch (sortBy) {
        case 'distance':
          filters.sortBy = 'nearest';
          break;
        case 'date':
          filters.sortBy = 'latest';
          break;
        case 'rating':
          filters.sortBy = 'expiring_soon'; // fallback mapping
          break;
      }
    }
    dispatch(searchDonations(filters));
  }, [searchQuery, categoryFilter, distanceFilter, sortBy, dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      showToast({ message: error, type: 'destructive' });
    }
  }, [error, showToast]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleCategoryChange = (category: string) => {
    setCategoryFilter(category);
  };

  const handleDistanceChange = (distance: string) => {
    setDistanceFilter(distance);
  };

  const handleSortChange = (sort: 'relevance' | 'distance' | 'date' | 'rating') => {
    setSortBy(sort);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
    setDistanceFilter('all');
    setSortBy('relevance');
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-3 h-3 ${
          i < rating 
            ? 'text-yellow-400 fill-current' 
            : 'text-gray-300'
        }`}
      />
    ));
  };

  const formatDistance = (distance: number) => {
    if (distance < 1) {
      return `${Math.round(distance * 5280)} ft`;
    }
    return `${distance.toFixed(1)} miles`;
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'claimed':
        return 'bg-yellow-100 text-yellow-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading && donations.length === 0) {
    return <SearchPageSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Search Donations</h1>
          <p className="text-gray-600 mt-2">Find food donations in your area</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search for food donations..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Filter Toggle */}
          <Button
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2"
          >
            <Filter className="w-4 h-4" />
            Filters
            {showFilters && (
              <span className="ml-1 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                {[categoryFilter, distanceFilter].filter(f => f !== 'all').length}
              </span>
            )}
          </Button>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as 'relevance' | 'distance' | 'date' | 'rating')}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="relevance">Sort by Relevance</option>
            <option value="distance">Sort by Distance</option>
            <option value="date">Sort by Date</option>
            <option value="rating">Sort by Rating</option>
          </select>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Category Filter */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Category
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {categoryFilters.map((filter) => (
                    <Button
                      key={filter.value}
                      variant={categoryFilter === filter.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleCategoryChange(filter.value)}
                      className="justify-start"
                    >
                      {filter.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Distance Filter */}
              <div className="lg:w-48">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Distance
                </label>
                <div className="space-y-2">
                  {distanceFilters.map((filter) => (
                    <Button
                      key={filter.value}
                      variant={distanceFilter === filter.value ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleDistanceChange(filter.value)}
                      className="w-full justify-start"
                    >
                      {filter.label}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={clearAllFilters}
                  className="flex items-center gap-2"
                >
                  <X className="w-4 h-4" />
                  Clear All
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Count */}
      <div className="mb-6">
        <p className="text-gray-600">
          {donations.length === 0 
            ? 'No results found'
            : `Found ${donations.length} donation${donations.length !== 1 ? 's' : ''}`
          }
        </p>
      </div>

      {/* Search Results */}
      <div className="space-y-4">
        {donations.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="w-12 h-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No donations found</h3>
              <p className="text-gray-600 text-center mb-4">
                {searchQuery || categoryFilter !== 'all' || distanceFilter !== 'all'
                  ? "Try adjusting your search terms or filters"
                  : "No donations are currently available in your area"
                }
              </p>
              {(searchQuery || categoryFilter !== 'all' || distanceFilter !== 'all') && (
                <Button variant="outline" onClick={clearAllFilters}>
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          donations.map((donation) => (
            <Card key={donation.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Image */}
                  <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center relative overflow-hidden">
                                        {'image' in donation && donation.image && typeof donation.image === 'string' ? (
                      <Image
                        src={donation.image}
                        alt={donation.title}
                        fill
                        className="object-cover rounded-lg"
                        sizes="96px"
                      />
                    ) : (
                      <Package className="w-8 h-8 text-gray-400" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {donation.title}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                          {donation.description}
                        </p>
                        
                        {/* Donor Info */}
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-gray-500">Donor:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {donation.donor && 'name' in donation.donor ? String(donation.donor.name) : 'Anonymous'}
                          </span>
                          {donation.donor?.rating && (
                            <div className="flex items-center gap-1">
                              {renderStars(donation.donor.rating)}
                              <span className="text-xs text-gray-600">
                                {donation.donor.rating}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Package className="w-3 h-3" />
                            <span>{donation.quantity} {donation.unit}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{donation.pickupAddress?.city || 'Location not specified'}</span>
                            {('distance' in donation && donation.distance) ? (
                              <span>({formatDistance(Number(donation.distance))})</span>
                            ) : null}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatTime(donation.createdAt)}</span>
                          </div>
                        </div>

                        {/* Expiry */}
                        <div className="mt-2 text-sm text-gray-500">
                          <span>Expires: {new Date(donation.expiryDate).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Status and Actions */}
                      <div className="flex flex-col items-end gap-2">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(donation.status)}`}>
                          {donation.status.charAt(0).toUpperCase() + donation.status.slice(1)}
                        </div>
                        
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                          {donation.status === 'available' && (
                            <Button size="sm">
                              Claim
                            </Button>
                          )}
                        </div>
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
      {isLoading && donations.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}
    </div>
  )
} 