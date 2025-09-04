'use client';

import { motion } from 'framer-motion';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Grid3X3,
  List,
  Globe,
  User,
  Loader2
} from 'lucide-react';
import { RootState, AppDispatch } from '../../redux/store';
import { fetchDonations } from '../../redux/slices/donationsSlice';
import DonationCard from '../../components/donations/DonationCard';
import DonationFilterModal from '../../components/donations/DonationFilterModal';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';
import FormInput from '../../components/common/FormInput';
import LoadingState from '../../components/common/LoadingState';
import { cn } from '../../lib/utils';
import { useToast } from '@/hooks/useToast';
import { useRouter } from 'next/navigation';
import { useDonationsInfinite } from '../../hooks/useDonationsInfinite';
import { Donation, DonationFilters } from '../../types/donations';

export default function DonationsPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { success, info } = useToast();
  const router = useRouter();
  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [donationView, setDonationView] = useState<'all' | 'my'>('all');
  const [showFilterModal, setShowFilterModal] = useState(false);

  // Use infinite scroll hook for all donations
  const {
    donations,
    hasNextPage,
    isLoading,
    isLoadingMore,
    error,
    fetchNextPage,
    refresh,
    applyFilters,
    currentFilters,
    totalCount,
  } = useDonationsInfinite({
    initialFilters: { 
      limit: 12, 
      sortBy: 'publishedAt' as const, 
      sortOrder: 'desc' as const,
      status: 'ACTIVE'
    },
    limit: 12,
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'GRAINS_CEREALS', label: 'Grains & Cereals' },
    { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables' },
    { value: 'DAIRY_PRODUCTS', label: 'Dairy Products' },
    { value: 'BAKERY_ITEMS', label: 'Bakery Items' },
    { value: 'PREPARED_MEALS', label: 'Prepared Meals' },
    { value: 'PACKAGED_FOODS', label: 'Packaged Foods' },
    { value: 'BEVERAGES', label: 'Beverages' },
    { value: 'FROZEN_FOODS', label: 'Frozen Foods' },
    { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices' },
    { value: 'OTHER', label: 'Other' },
  ];

  // Handle search
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    const filters: DonationFilters = {
      ...currentFilters,
      search: query || undefined,
    };
    applyFilters(filters);
  }, [currentFilters, applyFilters]);

  // Handle filter application
  const handleApplyFilters = useCallback((filters: DonationFilters) => {
    const newFilters: DonationFilters = {
      ...filters,
      search: searchQuery || undefined,
    };
    applyFilters(newFilters);
  }, [searchQuery, applyFilters]);

  // Handle donation view change
  const handleDonationViewChange = (view: 'all' | 'my') => {
    setDonationView(view);
    setSearchQuery('');
    // Reset filters when switching views
    applyFilters({ 
      limit: 12, 
      sortBy: 'publishedAt' as const, 
      sortOrder: 'desc' as const,
      status: 'ACTIVE'
    });
  };

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isLoadingMore) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasNextPage, isLoadingMore, fetchNextPage]);

  // Filter out invalid donations
  const validDonations = donations.filter(donation => 
    donation && donation.title && donation.description
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  const handleRetry = () => {
    refresh();
  };

  // Safely get city from address
  const getDonationCity = (donation: Donation): string => {
    return donation.address?.city || 'Unknown Location';
  };

  // Safely count expiring soon donations
  const getExpiringSoonCount = (donations: Donation[]): number => {
    return donations.filter(d => {
      if (!d.expiryDate) return false;
      const expiry = new Date(d.expiryDate);
      const now = new Date();
      const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays <= 1;
    }).length;
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="container mx-auto px-4 py-8 space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-100">
              <Package className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">
                {donationView === 'all' ? 'Available Donations' : 'My Donations'}
              </h1>
              <p className="text-muted-foreground">
                {donationView === 'all' 
                  ? 'Find fresh food available in your community'
                  : 'Manage your food donations and track their status'
                }
              </p>
            </div>
          </div>
          
          <ActionButton 
            className="bg-green-600 hover:bg-green-700"
            onClick={() => router.push('/donations/create')}
          >
            <Plus className="h-4 w-4 mr-2" />
            Donate Food
          </ActionButton>
        </div>

        {/* Donation View Toggle */}
        <div className="flex items-center justify-center">
          <div className="bg-gray-100 rounded-lg p-1 flex items-center">
            <button
              onClick={() => handleDonationViewChange('all')}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                donationView === 'all'
                  ? 'bg-white text-green-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              )}
            >
              <Globe className="h-4 w-4" />
              All Available
            </button>
            <button
              onClick={() => handleDonationViewChange('my')}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                donationView === 'my'
                  ? 'bg-white text-green-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              )}
            >
              <User className="h-4 w-4" />
              My Donations
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
            <Package className="h-8 w-8 text-blue-600" />
            <div>
              <div className="text-2xl font-bold text-blue-600">{validDonations.length}</div>
              <div className="text-sm text-blue-600">
                {donationView === 'all' ? 'Available Items' : 'My Items'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
            <Clock className="h-8 w-8 text-green-600" />
            <div>
              <div className="text-2xl font-bold text-green-600">
                {getExpiringSoonCount(validDonations)}
              </div>
              <div className="text-sm text-green-600">Expiring Soon</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
            <MapPin className="h-8 w-8 text-purple-600" />
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {new Set(validDonations.map(d => getDonationCity(d))).size}
              </div>
              <div className="text-sm text-purple-600">Locations</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Filters and Search */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="flex items-center gap-4">
              <FormInput
                placeholder={donationView === 'all' ? "Search for food items..." : "Search your donations..."}
                value={searchQuery}
                onChange={handleSearch}
                icon={<Search className="h-4 w-4" />}
                className="flex-1"
              />
              
              {/* Filter Button */}
              <ActionButton
                variant="outline"
                onClick={() => setShowFilterModal(true)}
                className="flex items-center gap-2"
              >
                <Filter className="h-4 w-4" />
                Filters
              </ActionButton>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">
                {totalCount > 0 ? `${validDonations.length} of ${totalCount}` : validDonations.length} donations
              </div>
              
              <div className="flex items-center border rounded-lg">
                <ActionButton
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="rounded-r-none"
                >
                  <Grid3X3 className="h-4 w-4" />
                </ActionButton>
                <ActionButton
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </ActionButton>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Donations Grid/List */}
      <motion.div variants={itemVariants}>
        {isLoading && validDonations.length === 0 ? (
          <div className="text-center py-12">
            <LoadingState text="Loading donations..." />
          </div>
        ) : error ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <Package className="h-12 w-12 mx-auto text-red-500" />
              <div>
                <h3 className="font-semibold text-red-600">Failed to Load Donations</h3>
                <p className="text-sm text-muted-foreground">{error}</p>
              </div>
              <ActionButton
                onClick={handleRetry}
                variant="outline"
              >
                Try Again
              </ActionButton>
            </div>
          </Card>
        ) : validDonations.length === 0 ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <Package className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold">No Donations Found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery || Object.keys(currentFilters).length > 3
                    ? 'Try adjusting your search or filters'
                    : donationView === 'all'
                      ? 'Be the first to share food in your community!'
                      : 'You haven\'t created any donations yet.'
                  }
                </p>
              </div>
              {!searchQuery && Object.keys(currentFilters).length <= 3 && (
                <ActionButton 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => router.push('/donations/create')}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Donate Food
                </ActionButton>
              )}
            </div>
          </Card>
        ) : (
          <div className={cn(
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'space-y-4'
          )}>
            {validDonations.map((donation, index) => (
              <motion.div
                key={donation.id}
                variants={itemVariants}
                transition={{ delay: index * 0.05 }}
              >
                <DonationCard
                  donation={donation}
                  onClaim={() => {
                    success(`Successfully claimed donation! Check your claims for updates.`);
                    info(`Donation "${donation.title}" has been claimed.`);
                  }}
                  onCardClick={(id) => {
                    // Navigate to edit page for owner, details for others
                    if (donationView === 'my' && user?.id && (donation.donorId === user.id || donation.donor?.id === user.id)) {
                      // For my donations, go to edit page with donation data (NO API CALL NEEDED!)
                      
                      // Pass donation data in URL params to avoid API call
                      try {
                        const donationDataParam = encodeURIComponent(JSON.stringify(donation));
                        
                        // Check if URL would be too long (browsers have limits)
                        const fullUrl = `/donations/${id}/edit?donationData=${donationDataParam}`;
                        if (fullUrl.length > 2000) { // Safe limit for most browsers
                          router.push(`/donations/${id}/edit`);
                        } else {
                          router.push(fullUrl);
                        }
                      } catch {
                        router.push(`/donations/${id}/edit`);
                      }
                    } else {
                      // For all donations or non-owner, go to details page
                      router.push(`/donations/${id}`);
                    }
                  }}
                  showActions={donationView === 'all'}
                  isOwner={Boolean(donationView === 'my' && user?.id && (donation.donorId === user.id || donation.donor?.id === user.id))}
                  viewMode={viewMode}
                  className={viewMode === 'list' ? 'max-w-none' : ''}
                />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Load More Trigger */}
      {hasNextPage && validDonations.length > 0 && (
        <div ref={loadMoreRef} className="text-center py-8">
          {isLoadingMore ? (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading more donations...
            </div>
          ) : (
            <ActionButton 
              variant="outline"
              onClick={fetchNextPage}
            >
              Load More Donations
            </ActionButton>
          )}
        </div>
      )}

      {/* Filter Modal */}
      <DonationFilterModal
        isOpen={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApplyFilters={handleApplyFilters}
        initialFilters={currentFilters}
      />
    </motion.div>
  );
}