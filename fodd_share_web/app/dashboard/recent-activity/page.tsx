"use client"

import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { 
  Package, 
  Clock, 
  MapPin, 
  User,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Filter
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { fetchRecentActivity, setFilters, clearFilters } from "@/redux/slices/activitySlice"
import { useToast } from "@/hooks/useToastWeb"

const activityFilters = [
  { value: 'all', label: 'All Activities' },
  { value: 'donation', label: 'Donations' },
  { value: 'claim', label: 'Claims' },
  { value: 'pickup', label: 'Pickups' },
  { value: 'delivery', label: 'Deliveries' },
  { value: 'rating', label: 'Ratings' },
  { value: 'achievement', label: 'Achievements' },
];

export default function RecentActivityPage() {
  const dispatch = useDispatch<AppDispatch>();
  const { activities, filteredActivities, isLoading, error } = useSelector((state: RootState) => state.activity);
  const { showToast } = useToast();
  
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  // Fetch recent activity on component mount
  useEffect(() => {
    dispatch(fetchRecentActivity({}));
  }, [dispatch]);

  // Handle filtering
  useEffect(() => {
    const filters: any = {};
    if (selectedFilter !== 'all') {
      filters.type = selectedFilter;
    }
    dispatch(setFilters(filters));
  }, [selectedFilter, dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      showToast('error', error);
    }
  }, [error, showToast]);

  const handleFilterChange = (newFilter: string) => {
    setSelectedFilter(newFilter);
  };

  const handleSortChange = (newSort: 'newest' | 'oldest') => {
    setSortBy(newSort);
  };

  const sortedActivities = [...filteredActivities].sort((a, b) => {
    const dateA = new Date(a.timestamp).getTime();
    const dateB = new Date(b.timestamp).getTime();
    return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'donation':
        return <Package className="w-4 h-4 text-green-500" />;
      case 'claim':
        return <User className="w-4 h-4 text-blue-500" />;
      case 'pickup':
        return <MapPin className="w-4 h-4 text-orange-500" />;
      case 'delivery':
        return <Package className="w-4 h-4 text-purple-500" />;
      case 'rating':
        return <CheckCircle className="w-4 h-4 text-yellow-500" />;
      case 'achievement':
        return <CheckCircle className="w-4 h-4 text-yellow-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in_progress':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-blue-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    if (diffInMinutes < 2880) return 'Yesterday';
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  if (isLoading && activities.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Loading recent activity...</span>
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
          <h1 className="text-3xl font-bold text-gray-900">Recent Activity</h1>
          <p className="text-gray-600 mt-2">Track your food sharing activities</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Activity Type Filter */}
          <div className="flex gap-2 flex-wrap">
            {activityFilters.map((filter) => (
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
            onChange={(e) => handleSortChange(e.target.value as 'newest' | 'oldest')}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="newest">Sort by Newest</option>
            <option value="oldest">Sort by Oldest</option>
          </select>
        </div>
      </div>

      {/* Activity List */}
      <div className="space-y-4">
        {sortedActivities.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Clock className="w-12 h-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No activity found</h3>
              <p className="text-gray-600 text-center mb-4">
                {selectedFilter !== 'all' 
                  ? "No activities of this type found"
                  : "You haven't performed any activities yet. Start by creating a donation or claiming food!"
                }
              </p>
              {selectedFilter === 'all' && (
                <div className="flex gap-2">
                  <Button onClick={() => window.location.href = '/donations/create'}>
                    Create Donation
                  </Button>
                  <Button variant="outline" onClick={() => window.location.href = '/donations'}>
                    Browse Donations
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          sortedActivities.map((activity) => (
            <Card key={activity.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {/* Activity Icon */}
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    {getActivityIcon(activity.type)}
                  </div>

                  {/* Activity Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {activity.title}
                        </h3>
                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">
                          {activity.description}
                        </p>
                        
                        {/* Activity Details */}
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatTime(activity.timestamp)}</span>
                          </div>
                          {activity.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span>{activity.location}</span>
                            </div>
                          )}
                          {activity.user && (
                            <div className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              <span>{activity.user}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Status */}
                      <div className="flex flex-col items-end gap-2">
                        <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(activity.status)}`}>
                          {getStatusIcon(activity.status)}
                          {activity.status.charAt(0).toUpperCase() + activity.status.slice(1)}
                        </div>
                        
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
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
      {isLoading && activities.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}
    </div>
  )
}
