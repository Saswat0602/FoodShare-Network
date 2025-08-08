'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Star, 
  Plus, 
  Filter, 
  Search, 
  User,
  Calendar,
  MessageSquare,
  TrendingUp,
  Award
} from 'lucide-react';
import { RootState, AppDispatch } from '../../redux/store';
import { fetchRatings } from '../../redux/slices/ratingsSlice';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';
import FormInput from '../../components/common/FormInput';
import LoadingState from '../../components/common/LoadingState';
import { cn } from '../../lib/utils';

interface Rating {
  id: string;
  donationId: string;
  donationTitle: string;
  rater: {
    id: string;
    name: string;
    avatar?: string;
  };
  ratee: {
    id: string;
    name: string;
    avatar?: string;
  };
  rating: number;
  comment: string;
  aspects: {
    communication: number;
    timeliness: number;
    quality: number;
    overall: number;
  };
  type: 'donor_to_recipient' | 'recipient_to_donor';
  createdAt: string;
  isVerified: boolean;
}

const ratingFilters = [
  { value: 'all', label: 'All Ratings' },
  { value: 'donor_to_recipient', label: 'Donor Reviews' },
  { value: 'recipient_to_donor', label: 'Recipient Reviews' },
  { value: '5', label: '5 Stars' },
  { value: '4', label: '4+ Stars' },
  { value: '3', label: '3+ Stars' },
];

// Mock data - replace with actual API call
const getMockRatings = (): Rating[] => [
  {
    id: '1',
    donationId: 'don-1',
    donationTitle: 'Fresh Vegetables & Fruits',
    rater: {
      id: 'user-2',
      name: 'Mike Chen',
    },
    ratee: {
      id: 'user-1',
      name: 'Sarah Johnson',
    },
    rating: 5,
    comment: 'Amazing donation! The vegetables were incredibly fresh and well-packaged. Sarah was very communicative and flexible with pickup times. Would definitely recommend!',
    aspects: {
      communication: 5,
      timeliness: 5,
      quality: 5,
      overall: 5,
    },
    type: 'recipient_to_donor',
    createdAt: '2024-01-19T14:30:00Z',
    isVerified: true,
  },
  {
    id: '2',
    donationId: 'don-2',
    donationTitle: 'Bread & Pastries',
    rater: {
      id: 'user-3',
      name: 'Emily Davis',
    },
    ratee: {
      id: 'user-4',
      name: 'John Smith',
    },
    rating: 4,
    comment: 'John was punctual and respectful during pickup. Great communication throughout the process. The food went to a good cause!',
    aspects: {
      communication: 5,
      timeliness: 4,
      quality: 4,
      overall: 4,
    },
    type: 'donor_to_recipient',
    createdAt: '2024-01-18T16:45:00Z',
    isVerified: true,
  },
  {
    id: '3',
    donationId: 'don-3',
    donationTitle: 'Canned Goods & Pantry Items',
    rater: {
      id: 'user-5',
      name: 'Alex Wilson',
    },
    ratee: {
      id: 'user-6',
      name: 'Lisa Brown',
    },
    rating: 5,
    comment: 'Lisa provided excellent quality items that were well within expiration dates. Very organized and helpful throughout the process.',
    aspects: {
      communication: 4,
      timeliness: 5,
      quality: 5,
      overall: 5,
    },
    type: 'recipient_to_donor',
    createdAt: '2024-01-17T10:20:00Z',
    isVerified: false,
  },
];

export default function RatingsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { ratings, isLoading, error } = useSelector((state: RootState) => state.ratings);
  
  const [mockRatings] = useState<Rating[]>(getMockRatings());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'lowest'>('newest');

  useEffect(() => {
    dispatch(fetchRatings({}));
  }, [dispatch]);

  // Use mock data for now
  const allRatings = mockRatings;

  const filteredRatings = allRatings.filter(rating => {
    const matchesSearch = rating.donationTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         rating.rater.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         rating.ratee.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         rating.comment.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesFilter = true;
    if (selectedFilter === 'donor_to_recipient' || selectedFilter === 'recipient_to_donor') {
      matchesFilter = rating.type === selectedFilter;
    } else if (['5', '4', '3'].includes(selectedFilter)) {
      const minRating = parseInt(selectedFilter);
      matchesFilter = rating.rating >= minRating;
    }
    
    return matchesSearch && matchesFilter;
  });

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

  const averageRating = allRatings.length > 0 
    ? allRatings.reduce((sum, rating) => sum + rating.rating, 0) / allRatings.length 
    : 0;

  const ratingDistribution = {
    5: allRatings.filter(r => r.rating === 5).length,
    4: allRatings.filter(r => r.rating === 4).length,
    3: allRatings.filter(r => r.rating === 3).length,
    2: allRatings.filter(r => r.rating === 2).length,
    1: allRatings.filter(r => r.rating === 1).length,
  };

  const StarRating = ({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) => {
    const starSize = size === 'sm' ? 'h-4 w-4' : size === 'md' ? 'h-5 w-5' : 'h-6 w-6';
    
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              starSize,
              star <= rating 
                ? 'text-yellow-400 fill-yellow-400' 
                : 'text-gray-300'
            )}
          />
        ))}
      </div>
    );
  };

  const RatingCard = ({ rating, index }: { rating: Rating; index: number }) => {
    const timeAgo = new Date(rating.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card hover className="transition-all duration-200 hover:shadow-md">
          <div className="space-y-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold">{rating.donationTitle}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <StarRating rating={rating.rating} />
                  <span className="text-sm text-muted-foreground">
                    ({rating.rating}/5)
                  </span>
                  {rating.isVerified && (
                    <div className="flex items-center gap-1 text-green-600">
                      <Award className="h-3 w-3" />
                      <span className="text-xs">Verified</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                {timeAgo}
              </div>
            </div>

            {/* Participants */}
            <div className="flex items-center gap-4 p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">{rating.rater.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {rating.type === 'donor_to_recipient' ? 'Donor' : 'Recipient'}
                  </div>
                </div>
              </div>
              <div className="text-muted-foreground">→</div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <User className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <div className="text-sm font-medium">{rating.ratee.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {rating.type === 'donor_to_recipient' ? 'Recipient' : 'Donor'}
                  </div>
                </div>
              </div>
            </div>

            {/* Aspects Breakdown */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(rating.aspects).map(([aspect, value]) => (
                <div key={aspect} className="text-center">
                  <div className="text-lg font-semibold">{value}/5</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {aspect}
                  </div>
                </div>
              ))}
            </div>

            {/* Comment */}
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Review</span>
              </div>
              <p className="text-sm text-gray-700">{rating.comment}</p>
            </div>
          </div>
        </Card>
      </motion.div>
    );
  };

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
      className="container mx-auto px-4 py-8 space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-yellow-100">
              <Star className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Community Ratings</h1>
              <p className="text-muted-foreground">
                Reviews and feedback from the community
              </p>
            </div>
          </div>
          
          <ActionButton className="bg-yellow-600 hover:bg-yellow-700">
            <Plus className="h-4 w-4 mr-2" />
            Write Review
          </ActionButton>
        </div>

        {/* Rating Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Overall Rating */}
          <Card>
            <div className="text-center space-y-2">
              <div className="text-4xl font-bold">{averageRating.toFixed(1)}</div>
              <StarRating rating={Math.round(averageRating)} size="lg" />
              <div className="text-sm text-muted-foreground">
                Based on {allRatings.length} reviews
              </div>
            </div>
          </Card>

          {/* Rating Distribution */}
          <Card className="md:col-span-2">
            <h3 className="font-semibold mb-4">Rating Distribution</h3>
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = ratingDistribution[stars as keyof typeof ratingDistribution];
                const percentage = allRatings.length > 0 ? (count / allRatings.length) * 100 : 0;
                
                return (
                  <div key={stars} className="flex items-center gap-3">
                    <div className="flex items-center gap-1 w-16">
                      <span className="text-sm">{stars}</span>
                      <Star className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-yellow-400 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-muted-foreground w-8">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </motion.div>

      {/* Filters and Search */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="space-y-4">
            {/* Search */}
            <FormInput
              placeholder="Search reviews..."
              value={searchQuery}
              onChange={setSearchQuery}
              icon={<Search className="h-4 w-4" />}
              className="max-w-md"
            />

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={selectedFilter}
                  onChange={(e) => setSelectedFilter(e.target.value)}
                  className="border border-input bg-background px-3 py-2 rounded-md text-sm"
                >
                  {ratingFilters.map(filter => (
                    <option key={filter.value} value={filter.value}>
                      {filter.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="border border-input bg-background px-3 py-2 rounded-md text-sm"
                >
                  <option value="newest">Newest First</option>
                  <option value="highest">Highest Rating</option>
                  <option value="lowest">Lowest Rating</option>
                </select>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Ratings List */}
      <motion.div variants={itemVariants}>
        {isLoading ? (
          <div className="text-center py-12">
            <LoadingState text="Loading ratings..." />
          </div>
        ) : sortedRatings.length === 0 ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <Star className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold">No Ratings Found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery || selectedFilter !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'Be the first to write a review!'
                  }
                </p>
              </div>
              {!searchQuery && selectedFilter === 'all' && (
                <ActionButton className="bg-yellow-600 hover:bg-yellow-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Write Review
                </ActionButton>
              )}
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {sortedRatings.map((rating, index) => (
              <RatingCard 
                key={rating.id} 
                rating={rating} 
                index={index}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Load More */}
      {sortedRatings.length > 0 && (
        <motion.div variants={itemVariants} className="text-center">
          <ActionButton variant="outline">
            Load More Reviews
          </ActionButton>
        </motion.div>
      )}
    </motion.div>
  );
}
