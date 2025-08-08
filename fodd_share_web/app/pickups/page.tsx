'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  Truck, 
  Calendar, 
  MapPin, 
  Clock, 
  User, 
  Phone,
  Plus,
  Filter,
  Search,
  Navigation
} from 'lucide-react';
import { RootState, AppDispatch } from '../../redux/store';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';
import FormInput from '../../components/common/FormInput';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingState from '../../components/common/LoadingState';
import { cn } from '../../lib/utils';

interface Pickup {
  id: string;
  donationId: string;
  donationTitle: string;
  donor: {
    id: string;
    name: string;
    phone: string;
    rating: number;
  };
  recipient: {
    id: string;
    name: string;
    phone: string;
  };
  pickupAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    latitude: number;
    longitude: number;
  };
  scheduledDate: string;
  scheduledTime: string;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  estimatedDuration: number; // in minutes
}

const statusFilters = [
  { value: 'all', label: 'All Pickups' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

// Mock data - replace with actual API call
const getMockPickups = (): Pickup[] => [
  {
    id: '1',
    donationId: 'don-1',
    donationTitle: 'Fresh Vegetables & Fruits',
    donor: {
      id: 'user-1',
      name: 'Sarah Johnson',
      phone: '+1 (555) 123-4567',
      rating: 4.8,
    },
    recipient: {
      id: 'user-2',
      name: 'Mike Chen',
      phone: '+1 (555) 987-6543',
    },
    pickupAddress: {
      street: '123 Main St',
      city: 'Downtown',
      state: 'CA',
      zipCode: '90210',
      latitude: 34.0522,
      longitude: -118.2437,
    },
    scheduledDate: '2024-01-20',
    scheduledTime: '14:00',
    status: 'confirmed',
    notes: 'Use side entrance, ring doorbell twice',
    createdAt: '2024-01-19T10:00:00Z',
    estimatedDuration: 15,
  },
  {
    id: '2',
    donationId: 'don-2',
    donationTitle: 'Bread & Pastries',
    donor: {
      id: 'user-3',
      name: 'Emily Davis',
      phone: '+1 (555) 456-7890',
      rating: 4.9,
    },
    recipient: {
      id: 'user-4',
      name: 'John Smith',
      phone: '+1 (555) 321-0987',
    },
    pickupAddress: {
      street: '456 Oak Ave',
      city: 'Midtown',
      state: 'CA',
      zipCode: '90211',
      latitude: 34.0622,
      longitude: -118.2537,
    },
    scheduledDate: '2024-01-21',
    scheduledTime: '16:30',
    status: 'scheduled',
    createdAt: '2024-01-19T11:30:00Z',
    estimatedDuration: 20,
  },
];

export default function PickupsPage() {
  const dispatch = useDispatch<AppDispatch>();
  const [pickups] = useState<Pickup[]>(getMockPickups());
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'status' | 'location'>('date');

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const filteredPickups = pickups.filter(pickup => {
    const matchesSearch = pickup.donationTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pickup.donor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         pickup.recipient.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || pickup.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedPickups = [...filteredPickups].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(a.scheduledDate + 'T' + a.scheduledTime).getTime() - 
               new Date(b.scheduledDate + 'T' + b.scheduledTime).getTime();
      case 'status':
        return a.status.localeCompare(b.status);
      case 'location':
        return a.pickupAddress.city.localeCompare(b.pickupAddress.city);
      default:
        return 0;
    }
  });

  const formatDateTime = (date: string, time: string) => {
    const dateObj = new Date(date + 'T' + time);
    return {
      date: dateObj.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric' 
      }),
      time: dateObj.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }),
    };
  };

  const PickupCard = ({ pickup, index }: { pickup: Pickup; index: number }) => {
    const dateTime = formatDateTime(pickup.scheduledDate, pickup.scheduledTime);
    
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
                <h3 className="font-semibold text-lg">{pickup.donationTitle}</h3>
                <p className="text-sm text-muted-foreground">
                  Pickup ID: #{pickup.id}
                </p>
              </div>
              <StatusBadge 
                status={pickup.status}
                variant={
                  pickup.status === 'completed' ? 'success' :
                  pickup.status === 'confirmed' || pickup.status === 'in_progress' ? 'info' :
                  pickup.status === 'cancelled' ? 'error' : 'warning'
                }
              />
            </div>

            {/* Date & Time */}
            <div className="flex items-center gap-4 p-3 bg-blue-50 rounded-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
              <div>
                <div className="font-medium text-blue-900">{dateTime.date}</div>
                <div className="text-sm text-blue-700">{dateTime.time}</div>
              </div>
              <div className="ml-auto">
                <Clock className="h-4 w-4 text-blue-600 inline mr-1" />
                <span className="text-sm text-blue-700">{pickup.estimatedDuration} min</span>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-gray-500 mt-0.5" />
              <div className="flex-1">
                <div className="font-medium">{pickup.pickupAddress.street}</div>
                <div className="text-sm text-muted-foreground">
                  {pickup.pickupAddress.city}, {pickup.pickupAddress.state} {pickup.pickupAddress.zipCode}
                </div>
              </div>
              <ActionButton variant="outline" size="sm">
                <Navigation className="h-4 w-4 mr-2" />
                Directions
              </ActionButton>
            </div>

            {/* People */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Donor */}
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <div className="w-10 h-10 bg-green-200 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-green-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-green-900">Donor</div>
                  <div className="text-sm text-green-700 truncate">{pickup.donor.name}</div>
                  <div className="text-xs text-green-600">★ {pickup.donor.rating}</div>
                </div>
                <ActionButton variant="outline" size="sm">
                  <Phone className="h-4 w-4" />
                </ActionButton>
              </div>

              {/* Recipient */}
              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center">
                  <User className="h-5 w-5 text-purple-700" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-purple-900">Recipient</div>
                  <div className="text-sm text-purple-700 truncate">{pickup.recipient.name}</div>
                </div>
                <ActionButton variant="outline" size="sm">
                  <Phone className="h-4 w-4" />
                </ActionButton>
              </div>
            </div>

            {/* Notes */}
            {pickup.notes && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="font-medium text-yellow-900 mb-1">Special Instructions</div>
                <div className="text-sm text-yellow-700">{pickup.notes}</div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-2 border-t">
              {pickup.status === 'scheduled' && (
                <>
                  <ActionButton size="sm" className="flex-1">
                    Confirm Pickup
                  </ActionButton>
                  <ActionButton variant="outline" size="sm">
                    Reschedule
                  </ActionButton>
                </>
              )}
              {pickup.status === 'confirmed' && (
                <>
                  <ActionButton size="sm" className="flex-1">
                    Start Pickup
                  </ActionButton>
                  <ActionButton variant="outline" size="sm">
                    Contact Donor
                  </ActionButton>
                </>
              )}
              {pickup.status === 'in_progress' && (
                <ActionButton size="sm" className="flex-1">
                  Mark as Completed
                </ActionButton>
              )}
              <ActionButton variant="ghost" size="sm">
                View Details
              </ActionButton>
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
            <div className="p-2 rounded-lg bg-orange-100">
              <Truck className="h-6 w-6 text-orange-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Pickups</h1>
              <p className="text-muted-foreground">
                Manage and track your food pickup schedule
              </p>
            </div>
          </div>
          
          <ActionButton className="bg-orange-600 hover:bg-orange-700">
            <Plus className="h-4 w-4 mr-2" />
            Schedule Pickup
          </ActionButton>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {statusFilters.slice(1, 5).map((filter) => {
            const count = pickups.filter(p => p.status === filter.value).length;
            return (
              <Card key={filter.value} className="text-center">
                <div className="space-y-1">
                  <div className="text-2xl font-bold">{count}</div>
                  <div className="text-sm text-muted-foreground">{filter.label}</div>
                </div>
              </Card>
            );
          })}
        </div>
      </motion.div>

      {/* Filters and Search */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="space-y-4">
            {/* Search */}
            <FormInput
              placeholder="Search pickups..."
              value={searchQuery}
              onChange={setSearchQuery}
              icon={<Search className="h-4 w-4" />}
              className="max-w-md"
            />

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4">
              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="border border-input bg-background px-3 py-2 rounded-md text-sm"
                >
                  {statusFilters.map(filter => (
                    <option key={filter.value} value={filter.value}>
                      {filter.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sort By */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="border border-input bg-background px-3 py-2 rounded-md text-sm"
                >
                  <option value="date">Date & Time</option>
                  <option value="status">Status</option>
                  <option value="location">Location</option>
                </select>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Pickups List */}
      <motion.div variants={itemVariants}>
        {isLoading ? (
          <div className="text-center py-12">
            <LoadingState text="Loading pickups..." />
          </div>
        ) : sortedPickups.length === 0 ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <Truck className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold">No Pickups Found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchQuery || statusFilter !== 'all' 
                    ? 'Try adjusting your search or filters'
                    : 'Schedule your first pickup to get started!'
                  }
                </p>
              </div>
              {!searchQuery && statusFilter === 'all' && (
                <ActionButton className="bg-orange-600 hover:bg-orange-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Schedule Pickup
                </ActionButton>
              )}
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {sortedPickups.map((pickup, index) => (
              <PickupCard 
                key={pickup.id} 
                pickup={pickup} 
                index={index}
              />
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
