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
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  User,
  Heart,
  Calendar,
  Phone,
  Mail
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { fetchClaims, setFilters } from "@/redux/slices/claimsSlice"
import { useToast } from "@/hooks/useToast"
import { ClaimsPageSkeleton } from "@/components/loader"
import { DonationImage } from "@/components/ui/SmartImage"
import { DeliveryMapView } from "@/components/ui/MapView"
import type { ClaimFilters } from "@/types/claims"

const statusFilters = [
  { value: 'all', label: 'All Claims' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'IN_TRANSIT', label: 'In Transit' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'EXPIRED', label: 'Expired' },
];

export default function ClaimsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { claims, filteredClaims, isLoading, error } = useSelector((state: RootState) => state.claims);
  const { showToast } = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'status' | 'donation'>('date');
  const [activeTab, setActiveTab] = useState<'my-claims' | 'donor-claims'>('my-claims');

  // Fetch claims on component mount and when tab changes
  useEffect(() => {
    const role = activeTab === 'my-claims' ? 'claimant' : 'donor';
    dispatch(fetchClaims({ role }));
  }, [dispatch, activeTab]);

  // Handle search and filtering
  useEffect(() => {
    const filters: ClaimFilters = {};
    if (statusFilter !== 'all') {
      filters.status = statusFilter;
    }
    dispatch(setFilters(filters));
  }, [statusFilter, dispatch]);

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
        return (a.donation.title || '').localeCompare(b.donation.title || '');
      default:
        return 0;
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'CONFIRMED':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'SCHEDULED':
        return <Calendar className="w-4 h-4 text-blue-500" />;
      case 'IN_TRANSIT':
        return <Package className="w-4 h-4 text-purple-500" />;
      case 'DELIVERED':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'COMPLETED':
        return <CheckCircle className="w-4 h-4 text-blue-600" />;
      case 'CANCELLED':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'EXPIRED':
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'IN_TRANSIT':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'EXPIRED':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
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
          <h1 className="text-3xl font-bold text-foreground">Claims Management</h1>
          <p className="text-muted-foreground mt-2">Manage your food donation claims and donor requests</p>
        </div>
        <div className="flex gap-2">
          <Link href="/donations">
            <Button variant="outline" className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              Browse Donations
            </Button>
          </Link>
          <Link href="/claims/create">
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Claim
            </Button>
          </Link>
        </div>
      </div>

      {/* Role-based Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'my-claims' | 'donor-claims')} className="mb-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="my-claims" className="flex items-center gap-2">
            <User className="w-4 h-4" />
            My Claims
          </TabsTrigger>
          <TabsTrigger value="donor-claims" className="flex items-center gap-2">
            <Heart className="w-4 h-4" />
            Donor Requests
          </TabsTrigger>
        </TabsList>

        {/* My Claims Tab */}
        <TabsContent value="my-claims" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                My Claims
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search my claims..."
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
            </CardContent>
          </Card>
        </TabsContent>

        {/* Donor Requests Tab */}
        <TabsContent value="donor-claims" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5" />
                Donor Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search */}
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                    <Input
                      placeholder="Search donor requests..."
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
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Claims List - Shared between both tabs */}
      <div className="space-y-4">
        {sortedClaims.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Package className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">
                {activeTab === 'my-claims' ? 'No claims found' : 'No donor requests found'}
              </h3>
              <p className="text-muted-foreground text-center mb-4">
                {searchQuery || statusFilter !== 'all' 
                  ? "Try adjusting your search or filters"
                  : activeTab === 'my-claims' 
                    ? "You haven't made any claims yet. Start by browsing available donations!"
                    : "No one has claimed your donations yet. Share your donations to get requests!"
                }
              </p>
              {!searchQuery && statusFilter === 'all' && (
                <div className="flex gap-2">
                  {activeTab === 'my-claims' && (
                    <Link href="/donations">
                      <Button>Browse Donations</Button>
                    </Link>
                  )}
                  {activeTab === 'donor-claims' && (
                    <Link href="/donations/create">
                      <Button>Create Donation</Button>
                    </Link>
                  )}
                </div>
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
                        alt={claim.donation.title || 'Donation'}
                        className="w-full h-full rounded-lg object-cover"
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
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-foreground truncate">
                            {claim.donation.title}
                          </h3>
                          <Badge variant="outline" className="text-xs">
                            {claim.requestedQuantity || claim.confirmedQuantity || 0} items
                          </Badge>
                        </div>
                        
                        {/* Role-specific info */}
                        {activeTab === 'my-claims' ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Donor:</span>
                              <span className="text-sm font-medium text-foreground">
                                {claim.donation.donor.profile.displayName || 'Unknown'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="w-3 h-3 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                {claim.donation.donor.email}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-muted-foreground">Claimant:</span>
                              <span className="text-sm font-medium text-foreground">
                                {claim.claimant.profile.displayName || 'Unknown'}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="w-3 h-3 text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">
                                {claim.claimant.email}
                              </span>
                            </div>
                            {claim.claimant.profile.phoneNumber && (
                              <div className="flex items-center gap-2">
                                <Phone className="w-3 h-3 text-muted-foreground" />
                                <span className="text-sm text-muted-foreground">
                                  {claim.claimant.profile.phoneNumber}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Location and Time */}
                        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            <span>{claim.donation.address?.city || 'Location not specified'}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(claim.createdAt).date}</span>
                          </div>
                        </div>

                        {/* Notes */}
                        {claim.notes && (
                          <div className="mt-2 p-2 bg-muted rounded-md">
                            <p className="text-sm text-muted-foreground">
                              <strong>Notes:</strong> {claim.notes}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Status and Actions */}
                      <div className="flex flex-col items-end gap-2">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(claim.status)}`}>
                          {getStatusIcon(claim.status)}
                          {claim.status.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                        </div>
                        
                        <div className="flex gap-2">
                          <Link href={`/claims/${claim.id}`}>
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                          </Link>
                          {activeTab === 'donor-claims' && claim.status === 'PENDING' && (
                            <Link href={`/claims/${claim.id}/manage`}>
                              <Button size="sm">
                                Manage
                              </Button>
                            </Link>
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
              name: claim.donation.title || 'Unknown Donation',
              address: claim.donation.address?.street || 'Address not specified',
              city: claim.donation.address?.city || 'City not specified',
              state: claim.donation.address?.state || 'State not specified',
              zipCode: claim.donation.address?.postalCode || 'ZIP not specified',
              country: claim.donation.address?.country || 'Country not specified',
              type: 'delivery' as const,
            }))}
            className="mt-6"
          />
        </div>
      )}
    </div>
  )
} 