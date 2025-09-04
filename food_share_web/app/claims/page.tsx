"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useDispatch, useSelector } from "react-redux"
import { 
  Plus, 
  Search, 
  MapPin, 
  Clock, 
  Package,
  Star,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { fetchClaims, setFilters } from "@/redux/slices/claimsSlice"
import { useToast } from "@/hooks/useToast"
import { ClaimsPageSkeleton } from "@/components/loader"
import { DonationImage } from "@/components/ui/SmartImage"
import { DeliveryMapView } from "@/components/ui/MapView"
import type { SearchFilters } from "@/types/api"

const statusFilters = [
  { value: 'all', label: 'All Claims' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function ClaimsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { claims, filteredClaims, isLoading, error } = useSelector((state: RootState) => state.claims);
  const { showToast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'status' | 'donation'>('date');

  // Fetch claims on component mount
  useEffect(() => {
    dispatch(fetchClaims({}));
  }, [dispatch]);

  // Handle search and filtering
  useEffect(() => {
    const filters: SearchFilters = {};
    if (statusFilter !== 'all') {
      filters.status = statusFilter;
    }
    if (searchQuery) {
      filters.search = searchQuery;
    }
    dispatch(setFilters(filters));
  }, [searchQuery, statusFilter, dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      showToast({ message: error, type: 'destructive' });
    }
  }, [error, showToast]);

  const handleStatusFilterChange = (newStatus: string) => {
    setStatusFilter(newStatus);
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleSortChange = (newSort: 'date' | 'status' | 'donation') => {
    setSortBy(newSort);
  };

  const sortedClaims = [...filteredClaims].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'status':
        return a.status.localeCompare(b.status);
      case 'donation':
        return (a.donationTitle || '').localeCompare(b.donationTitle || '');
      default:
        return 0;
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'completed':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }),
    };
  };

  if (isLoading && claims.length === 0) {
    return <ClaimsPageSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Claims</h1>
          <p className="text-muted-foreground mt-2">Manage your food donation claims</p>
        </div>
        <Link href="/claims/create">
          <Button className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create Claim
          </Button>
        </Link>
      </div>

      {/* Search and Filters */}
              <div className="bg-card rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
                              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search claims..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="flex gap-2 flex-wrap">
            {statusFilters.map((filter) => (
              <Button
                key={filter.value}
                variant={statusFilter === filter.value ? "default" : "outline"}
                size="sm"
                onClick={() => handleStatusFilterChange(filter.value)}
              >
                {filter.label}
              </Button>
            ))}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value as 'date' | 'status' | 'donation')}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="date">Sort by Date</option>
            <option value="status">Sort by Status</option>
            <option value="donation">Sort by Donation</option>
          </select>
        </div>
      </div>

      {/* Claims List */}
      <div className="space-y-4">
        {sortedClaims.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Package className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium text-foreground mb-2">No claims found</h3>
                  <p className="text-muted-foreground text-center mb-4">
                {searchQuery || statusFilter !== 'all' 
                  ? "Try adjusting your search or filters"
                  : "You haven't made any claims yet. Start by browsing available donations!"
                }
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <Link href="/donations">
                  <Button>Browse Donations</Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          sortedClaims.map((claim) => (
            <Card key={claim.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Image */}
                  <div className="w-24 h-24 flex-shrink-0">
                    {claim.donation?.images && claim.donation.images.length > 0 ? (
                      <DonationImage 
                        src={claim.donation.images[0].imageUrl} 
                        alt={claim.donationTitle || 'Donation'}
                        className="w-full h-full"
                      />
                    ) : (
                                              <div className="w-full h-full bg-muted rounded-lg flex items-center justify-center">
                          <Package className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-foreground truncate">
                          {claim.donationTitle}
                        </h3>
                        <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                          {claim.donation?.description || 'No description available'}
                        </p>
                        
                        {/* Donor Info */}
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-muted-foreground">Donor:</span>
                          <span className="text-sm font-medium text-foreground">
                            {claim.donor?.name || 'Unknown'}
                          </span>
                          {claim.donor?.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-400 fill-current" />
                              <span className="text-xs text-muted-foreground">
                                {claim.donor.rating}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Location and Time */}
                        <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{claim.pickupAddress?.city || 'Location not specified'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(claim.createdAt).date}</span>
                          </div>
                        </div>
                      </div>

                      {/* Status and Actions */}
                      <div className="flex flex-col items-end gap-2">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(claim.status)}`}>
                          {getStatusIcon(claim.status)}
                          {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                        </div>
                        
                        <div className="flex gap-2">
                          <Link href={`/claims/${claim.id}`}>
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                          </Link>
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
      {isLoading && claims.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}

      {/* Map View */}
      {sortedClaims.length > 0 && (
        <div className="mt-8">
          <DeliveryMapView
            locations={sortedClaims.map(claim => ({
              id: claim.id,
              name: claim.donationTitle || 'Unknown Donation',
              address: claim.pickupAddress?.street || 'Address not specified',
              city: claim.pickupAddress?.city || 'City not specified',
              state: claim.pickupAddress?.state || 'State not specified',
              zipCode: claim.pickupAddress?.zipCode || 'ZIP not specified',
              country: claim.pickupAddress?.country || 'Country not specified',
              type: 'delivery' as const,
            }))}
            className="mt-6"
          />
        </div>
      )}
    </div>
  )
} 