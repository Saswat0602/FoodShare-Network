'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Grid3X3,
  List
} from 'lucide-react';
import { RootState, AppDispatch } from '../../redux/store';
import { fetchDonations } from '../../redux/slices/donationsSlice';
import DonationCard from '../../components/donations/DonationCard';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';
import FormInput from '../../components/common/FormInput';
import LoadingState from '../../components/common/LoadingState';
import { cn } from '../../lib/utils';
import { useToast } from '@/hooks/useToast';
import { useRouter } from 'next/navigation';

export default function DonationsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { donations, isLoading, error } = useSelector((state: RootState) => state.donations);
  const { success, info } = useToast();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'newest' | 'distance' | 'expiry'>('newest');

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'fruits', label: 'Fruits' },
    { value: 'vegetables', label: 'Vegetables' },
    { value: 'dairy', label: 'Dairy' },
    { value: 'bread', label: 'Bread & Bakery' },
    { value: 'canned', label: 'Canned Goods' },
    { value: 'frozen', label: 'Frozen' },
    { value: 'pantry', label: 'Pantry Items' },
    { value: 'beverages', label: 'Beverages' },
    { value: 'meals', label: 'Ready Meals' },
    { value: 'other', label: 'Other' },
  ];

  useEffect(() => {
    dispatch(fetchDonations({}));
  }, [dispatch]);

  const filteredDonations = donations?.filter(donation => {
    const matchesSearch = donation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         donation.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || donation.category === selectedCategory;
    return matchesSearch && matchesCategory;
  }) || [];

  const sortedDonations = [...filteredDonations].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'expiry':
        return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      case 'distance':
        // Mock distance sorting - in real app, would calculate based on user location
        return Math.random() - 0.5;
      default:
        return 0;
    }
  });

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
              <h1 className="text-3xl font-bold">Available Donations</h1>
              <p className="text-muted-foreground">
                Find fresh food available in your community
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

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
            <Package className="h-8 w-8 text-blue-600" />
            <div>
              <div className="text-2xl font-bold text-blue-600">{filteredDonations.length}</div>
              <div className="text-sm text-blue-600">Available Items</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
            <Clock className="h-8 w-8 text-green-600" />
            <div>
              <div className="text-2xl font-bold text-green-600">
                {filteredDonations.filter(d => {
                  const expiry = new Date(d.expiryDate);
                  const now = new Date();
                  const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
                  return diffDays <= 1;
                }).length}
              </div>
              <div className="text-sm text-green-600">Expiring Soon</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
            <MapPin className="h-8 w-8 text-purple-600" />
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {new Set(filteredDonations.map(d => d.pickupAddress.city)).size}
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
            <FormInput
              placeholder="Search for food items..."
              value={searchQuery}
              onChange={setSearchQuery}
              icon={<Search className="h-4 w-4" />}
              className="max-w-md"
            />

            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Category Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="border border-input bg-background px-3 py-2 rounded-md text-sm"
                >
                  {categories.map(category => (
                    <option key={category.value} value={category.value}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'newest' | 'distance' | 'expiry')}
                  className="border border-input bg-background px-3 py-2 rounded-md text-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="expiry">Expiring Soon</option>
                  <option value="distance">Nearest</option>
                </select>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center border rounded-lg ml-auto">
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
        {isLoading ? (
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
                onClick={() => dispatch(fetchDonations({}))}
                variant="outline"
              >
                Try Again
              </ActionButton>
            </div>
          </Card>
        ) : sortedDonations.length === 0 ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <Package className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold">No Donations Found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery || selectedCategory !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'Be the first to share food in your community!'
                  }
                </p>
              </div>
              {!searchQuery && selectedCategory === 'all' && (
                <ActionButton className="bg-green-600 hover:bg-green-700">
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
            {sortedDonations.map((donation, index) => (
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
                  onViewDetails={(id) => console.log('View details:', id)}
                  className={viewMode === 'list' ? 'max-w-none' : ''}
                />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Load More */}
      {sortedDonations.length > 0 && (
        <motion.div variants={itemVariants} className="text-center">
          <ActionButton variant="outline">
            Load More Donations
          </ActionButton>
        </motion.div>
      )}
    </motion.div>
  );
}