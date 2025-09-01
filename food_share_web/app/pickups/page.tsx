"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useDispatch, useSelector } from "react-redux"
import { 
  Search, 
  MapPin, 
  Clock, 
  Package,
  Star,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Calendar
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { fetchPickups, setFilters } from "@/redux/slices/pickupsSlice"
import { useToast } from "@/hooks/useToast"
import { PickupsPageSkeleton } from "@/components/loader"
import { PickupMapView } from "@/components/ui/MapView"
import type { PickupFilters, PickupStatus } from "@/types/pickups"

const statusFilters = [
  { value: 'all', label: 'All Pickups' },
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'EN_ROUTE', label: 'En Route' },
  { value: 'ARRIVED', label: 'Arrived' },
  { value: 'PICKED_UP', label: 'Picked Up' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export default function PickupsPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { pickups, filteredPickups, isLoading, error } = useSelector((state: RootState) => state.pickups);
  const { showToast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'status' | 'location'>('date');

  // Fetch pickups on component mount
  useEffect(() => {
    dispatch(fetchPickups({}));
  }, [dispatch]);

  // Handle search and filtering
  useEffect(() => {
    const filters: PickupFilters = {};
    if (statusFilter !== 'all') {
      filters.status = statusFilter as PickupStatus;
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

  const handleSortChange = (newSort: 'date' | 'status' | 'location') => {
    setSortBy(newSort);
  };

  const sortedPickups = [...filteredPickups].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(a.assignedAt).getTime() - new Date(b.assignedAt).getTime();
      case 'status':
        return a.status.localeCompare(b.status);
      case 'location':
        return (a.pickupLocations[0]?.address.city || '').localeCompare(b.pickupLocations[0]?.address.city || '');
      default:
        return 0;
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ASSIGNED':
        return <Calendar className="w-4 h-4 text-blue-500" />;
      case 'ACCEPTED':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'EN_ROUTE':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'ARRIVED':
        return <MapPin className="w-4 h-4 text-orange-500" />;
      case 'PICKED_UP':
        return <Package className="w-4 h-4 text-purple-500" />;
      case 'DELIVERED':
        return <CheckCircle className="w-4 h-4 text-blue-500" />;
      case 'COMPLETED':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'CANCELLED':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ASSIGNED':
        return 'bg-blue-100 text-blue-800';
      case 'ACCEPTED':
        return 'bg-green-100 text-green-800';
      case 'EN_ROUTE':
        return 'bg-yellow-100 text-yellow-800';
      case 'ARRIVED':
        return 'bg-orange-100 text-orange-800';
      case 'PICKED_UP':
        return 'bg-purple-100 text-purple-800';
      case 'DELIVERED':
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETED':
        return 'bg-green-100 text-green-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };



  if (isLoading && pickups.length === 0) {
    return <PickupsPageSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Pickups</h1>
          <p className="text-gray-600 mt-2">Manage your scheduled food pickups</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search pickups..."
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
            onChange={(e) => handleSortChange(e.target.value as 'date' | 'status' | 'location')}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="date">Sort by Date</option>
            <option value="status">Sort by Status</option>
            <option value="location">Sort by Location</option>
          </select>
        </div>
      </div>

      {/* Pickups List */}
      <div className="space-y-4">
        {sortedPickups.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="w-12 h-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No pickups found</h3>
              <p className="text-gray-600 text-center mb-4">
                {searchQuery || statusFilter !== 'all' 
                  ? "Try adjusting your search or filters"
                  : "You don't have any scheduled pickups yet. Start by claiming a donation!"
                }
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <Button onClick={() => router.push('/donations')}>
                  Browse Donations
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          sortedPickups.map((pickup) => (
            <Card key={pickup.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col lg:flex-row gap-4">
                  {/* Image */}
                  <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center relative overflow-hidden">
                                        {pickup.claim?.donation?.image ? (
                      <Image
                        src={pickup.claim.donation.image}
                        alt={pickup.claim.donation.title}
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
                          {pickup.claim?.donation.title}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                          {pickup.claim?.donation?.description || 'No description available'}
                        </p>
                        
                        {/* Donor Info */}
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-sm text-gray-500">Donor:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {pickup.claim?.donation?.donor?.name || 'Unknown'}
                          </span>
                          {pickup.claim?.donation?.donor?.rating && (
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-400 fill-current" />
                              <span className="text-xs text-gray-600">
                                {pickup.claim?.donation?.donor.rating}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Recipient Info */}
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-gray-500">Recipient:</span>
                          <span className="text-sm font-medium text-gray-900">
                            {pickup.claim?.claimant?.name || 'Unknown'}
                          </span>
                        </div>

                        {/* Location and Time */}
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{pickup.pickupLocations[0]?.address?.city || 'Location not specified'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{new Date(pickup.assignedAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <span>•</span>
                            <span>{new Date(pickup.assignedAt).toLocaleTimeString()}</span>
                          </div>
                        </div>

                        {/* Notes */}
                        {pickup.claim?.notes && (
                          <div className="mt-2 p-2 bg-gray-50 rounded text-sm text-gray-600">
                            <span className="font-medium">Notes:</span> {pickup.claim?.notes}
                          </div>
                        )}
                      </div>

                      {/* Status and Actions */}
                      <div className="flex flex-col items-end gap-2">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(pickup.status)}`}>
                          {getStatusIcon(pickup.status)}
                          {pickup.status.replace('_', ' ').charAt(0).toUpperCase() + pickup.status.replace('_', ' ').slice(1)}
                        </div>
                        
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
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
      {isLoading && pickups.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}

      {/* Map View */}
      {sortedPickups.length > 0 && (
        <div className="mt-8">
          <PickupMapView
            locations={sortedPickups.map(pickup => ({
              id: pickup.id,
              name: pickup.claim?.donation.title,
              address: pickup.pickupLocations[0]?.address.street,
              city: pickup.pickupLocations[0]?.address.city,
              state: pickup.pickupLocations[0]?.address.state,
              zipCode: pickup.pickupLocations[0]?.address.zipCode,
              country: pickup.pickupLocations[0]?.address.country,
              type: 'pickup' as const,
            }))}
            className="mt-6"
          />
        </div>
      )}
    </div>
  )
}
