"use client"

import { useState, useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Package,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Plus
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { fetchSchedules, setFilters, clearFilters } from "@/redux/slices/scheduleSlice"
import { useToast } from "@/hooks/useToastWeb"

const scheduleFilters = [
  { value: 'all', label: 'All Events' },
  { value: 'pickup', label: 'Pickups' },
  { value: 'delivery', label: 'Deliveries' },
  { value: 'donation', label: 'Donations' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function SchedulePage() {
  const dispatch = useDispatch<AppDispatch>();
  const { schedules, filteredSchedules, isLoading, error } = useSelector((state: RootState) => state.schedule);
  const { showToast } = useToast();
  
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'type' | 'status'>('date');

  // Fetch schedules on component mount
  useEffect(() => {
    dispatch(fetchSchedules({}));
  }, [dispatch]);

  // Handle filtering
  useEffect(() => {
    const filters: any = {};
    if (selectedFilter !== 'all') {
      if (['pickup', 'delivery', 'donation'].includes(selectedFilter)) {
        filters.type = selectedFilter;
      } else {
        filters.status = selectedFilter;
      }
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

  const handleSortChange = (newSort: 'date' | 'type' | 'status') => {
    setSortBy(newSort);
  };

  const sortedSchedules = [...filteredSchedules].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime();
      case 'type':
        return a.type.localeCompare(b.type);
      case 'status':
        return a.status.localeCompare(b.status);
      default:
        return 0;
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled':
        return <Calendar className="w-4 h-4 text-blue-500" />;
      case 'in-progress':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'pickup':
        return <Package className="w-4 h-4 text-orange-500" />;
      case 'delivery':
        return <Package className="w-4 h-4 text-green-500" />;
      case 'donation':
        return <Package className="w-4 h-4 text-blue-500" />;
      default:
        return <Package className="w-4 h-4 text-gray-500" />;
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

  const getUpcomingSchedules = () => {
    const now = new Date();
    return sortedSchedules.filter(schedule => new Date(schedule.dateTime) > now);
  };

  const getPastSchedules = () => {
    const now = new Date();
    return sortedSchedules.filter(schedule => new Date(schedule.dateTime) <= now);
  };

  if (isLoading && schedules.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex items-center space-x-2">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span>Loading schedule...</span>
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
          <h1 className="text-3xl font-bold text-gray-900">Schedule</h1>
          <p className="text-gray-600 mt-2">Manage your food sharing schedule</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Event
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Type/Status Filter */}
          <div className="flex gap-2 flex-wrap">
            {scheduleFilters.map((filter) => (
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
            onChange={(e) => handleSortChange(e.target.value as 'date' | 'type' | 'status')}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="date">Sort by Date</option>
            <option value="type">Sort by Type</option>
            <option value="status">Sort by Status</option>
          </select>
        </div>
      </div>

      {/* Schedule Content */}
      <div className="space-y-8">
        {/* Upcoming Events */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Events</h2>
          <div className="space-y-4">
            {getUpcomingSchedules().length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <Calendar className="w-12 h-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming events</h3>
                  <p className="text-gray-600 text-center">
                    You don't have any scheduled events coming up.
                  </p>
                </CardContent>
              </Card>
            ) : (
              getUpcomingSchedules().map((schedule) => (
                <Card key={schedule.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                      {/* Icon and Type */}
                      <div className="flex items-start gap-3 flex-shrink-0">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          {getTypeIcon(schedule.type)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 capitalize">
                            {schedule.type}
                          </div>
                          <div className="text-sm text-gray-500">
                            {schedule.title}
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-gray-900 truncate">
                              {schedule.title}
                            </h3>
                            
                            {/* Location */}
                            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                              <MapPin className="w-3 h-3" />
                              <span>{schedule.location?.address || 'Location not specified'}</span>
                            </div>

                            {/* Date and Time */}
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>{formatDateTime(schedule.dateTime).date}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{formatDateTime(schedule.dateTime).time}</span>
                              </div>
                            </div>
                          </div>

                          {/* Status and Actions */}
                          <div className="flex flex-col items-end gap-2">
                            <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(schedule.status)}`}>
                              {getStatusIcon(schedule.status)}
                              {schedule.status.charAt(0).toUpperCase() + schedule.status.slice(1)}
                            </div>
                            
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">
                                View Details
                              </Button>
                              {schedule.status === 'scheduled' && (
                                <Button size="sm">
                                  Start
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
        </div>

        {/* Past Events */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Past Events</h2>
          <div className="space-y-4">
            {getPastSchedules().length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-8">
                  <Calendar className="w-12 h-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No past events</h3>
                  <p className="text-gray-600 text-center">
                    You haven't completed any events yet.
                  </p>
                </CardContent>
              </Card>
            ) : (
              getPastSchedules().map((schedule) => (
                <Card key={schedule.id} className="hover:shadow-md transition-shadow opacity-75">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row gap-4">
                      {/* Icon and Type */}
                      <div className="flex items-start gap-3 flex-shrink-0">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                          {getTypeIcon(schedule.type)}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-gray-900 capitalize">
                            {schedule.type}
                          </div>
                          <div className="text-sm text-gray-500">
                            {schedule.title}
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-semibold text-gray-900 truncate">
                              {schedule.title}
                            </h3>
                            
                            {/* Location */}
                            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500">
                              <MapPin className="w-3 h-3" />
                              <span>{schedule.location?.address || 'Location not specified'}</span>
                            </div>

                            {/* Date and Time */}
                            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                              <div className="flex items-center gap-1">
                                <Calendar className="w-3 h-3" />
                                <span>{formatDateTime(schedule.dateTime).date}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                <span>{formatDateTime(schedule.dateTime).time}</span>
                              </div>
                            </div>
                          </div>

                          {/* Status */}
                          <div className="flex flex-col items-end gap-2">
                            <div className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(schedule.status)}`}>
                              {getStatusIcon(schedule.status)}
                              {schedule.status.charAt(0).toUpperCase() + schedule.status.slice(1)}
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
        </div>
      </div>

      {/* Loading indicator for subsequent loads */}
      {isLoading && schedules.length > 0 && (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
      )}
    </div>
  )
} 