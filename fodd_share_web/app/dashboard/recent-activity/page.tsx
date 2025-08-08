'use client';

import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { 
  Activity, 
  Package, 
  Truck, 
  CheckCircle, 
  ShoppingCart,
  ArrowLeft,
  Filter,
  Inbox
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Card from '../../../components/common/Card';
import ActionButton from '../../../components/common/ActionButton';
import LoadingState from '../../../components/common/LoadingState';
import StatusBadge from '../../../components/common/StatusBadge';
import { cn } from '../../../lib/utils';

interface ActivityItem {
  id: string;
  type: 'donation' | 'pickup' | 'claim' | 'delivery';
  title: string;
  description: string;
  status: 'pending' | 'completed' | 'in_progress' | 'cancelled';
  time: string;
  timestamp: string;
}

const filters = [
  { key: 'all', label: 'All', icon: Activity },
  { key: 'donation', label: 'Donations', icon: Package },
  { key: 'pickup', label: 'Pickups', icon: Truck },
  { key: 'claim', label: 'Claims', icon: CheckCircle },
  { key: 'delivery', label: 'Deliveries', icon: ShoppingCart },
];

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'completed': return '#10B981';
    case 'in_progress': return '#F59E0B';
    case 'pending': return '#6B7280';
    case 'cancelled': return '#EF4444';
    default: return '#6B7280';
  }
};

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'donation': return Package;
    case 'pickup': return Truck;
    case 'claim': return CheckCircle;
    case 'delivery': return ShoppingCart;
    default: return Activity;
  }
};

// Mock data - replace with actual API call
const getMockActivities = (): ActivityItem[] => [
  {
    id: '1',
    type: 'donation',
    title: 'Food Donation Created',
    description: 'Fresh vegetables donated',
    status: 'completed',
    time: '2 hours ago',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '2',
    type: 'claim',
    title: 'Food Claimed',
    description: 'Bread and pastries claimed by John D.',
    status: 'in_progress',
    time: '4 hours ago',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '3',
    type: 'pickup',
    title: 'Pickup Scheduled',
    description: 'Pickup scheduled for tomorrow 3 PM',
    status: 'pending',
    time: '6 hours ago',
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '4',
    type: 'delivery',
    title: 'Food Delivered',
    description: 'Delivered to Community Center',
    status: 'completed',
    time: '1 day ago',
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '5',
    type: 'donation',
    title: 'Donation Expired',
    description: 'Canned goods donation expired',
    status: 'cancelled',
    time: '2 days ago',
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function RecentActivityPage() {
  const router = useRouter();
  const [activities] = useState<ActivityItem[]>(getMockActivities());
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  const filteredActivities = selectedFilter === 'all' 
    ? activities 
    : activities.filter(activity => activity.type === selectedFilter);

  const ActivityItemCard = ({ item, index }: { item: ActivityItem; index: number }) => {
    const Icon = getActivityIcon(item.type);
    
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
      >
        <Card 
          hover 
          className="transition-all duration-200 hover:shadow-md border-l-4"
          style={{ borderLeftColor: getStatusColor(item.status) }}
        >
          <div className="flex items-center gap-4">
            <div 
              className="p-3 rounded-full"
              style={{ backgroundColor: getStatusColor(item.status) + '15' }}
            >
              <Icon 
                className="h-6 w-6" 
                style={{ color: getStatusColor(item.status) }}
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-foreground">{item.title}</h3>
              <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
              <p className="text-xs text-muted-foreground mt-2">{item.time}</p>
            </div>
            
            <StatusBadge 
              status={item.status} 
              variant={
                item.status === 'completed' ? 'success' :
                item.status === 'in_progress' ? 'warning' :
                item.status === 'cancelled' ? 'error' : 'info'
              }
            />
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
        <div className="flex items-center gap-4">
          <ActionButton
            variant="outline"
            size="icon"
            onClick={() => router.push('/dashboard')}
          >
            <ArrowLeft className="h-4 w-4" />
          </ActionButton>
          
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-100">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Recent Activity</h1>
              <p className="text-muted-foreground">
                Track your recent food sharing activities
              </p>
            </div>
          </div>
        </div>

        {/* Activity Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {filters.slice(1).map((filter) => {
            const count = activities.filter(a => a.type === filter.key).length;
            const Icon = filter.icon;
            
            return (
              <Card key={filter.key} className="text-center">
                <div className="space-y-2">
                  <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{count}</div>
                    <div className="text-sm text-muted-foreground">{filter.label}</div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants}>
        <Card>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filter by:</span>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {filters.map((filter) => {
                const Icon = filter.icon;
                return (
                  <ActionButton
                    key={filter.key}
                    variant={selectedFilter === filter.key ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedFilter(filter.key)}
                    className="flex items-center gap-2"
                  >
                    <Icon className="h-4 w-4" />
                    {filter.label}
                  </ActionButton>
                );
              })}
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Activity List */}
      <motion.div variants={itemVariants}>
        {isLoading ? (
          <div className="text-center py-12">
            <LoadingState text="Loading activities..." />
          </div>
        ) : filteredActivities.length === 0 ? (
          <Card className="text-center py-12">
            <div className="space-y-4">
              <Inbox className="h-12 w-12 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold">No Activities Found</h3>
                <p className="text-sm text-muted-foreground">
                  {selectedFilter === 'all' 
                    ? 'No recent activities to show'
                    : `No ${selectedFilter} activities found`
                  }
                </p>
              </div>
              {selectedFilter !== 'all' && (
                <ActionButton
                  onClick={() => setSelectedFilter('all')}
                  variant="outline"
                >
                  Show All Activities
                </ActionButton>
              )}
            </div>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredActivities.map((activity, index) => (
              <ActivityItemCard 
                key={activity.id} 
                item={activity} 
                index={index}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Load More */}
      {filteredActivities.length > 0 && (
        <motion.div variants={itemVariants} className="text-center">
          <ActionButton variant="outline">
            Load More Activities
          </ActionButton>
        </motion.div>
      )}
    </motion.div>
  );
}
