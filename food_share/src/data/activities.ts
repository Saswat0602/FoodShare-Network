export interface Activity {
  id: string;
  title: string;
  status: 'available' | 'completed' | 'scheduled' | 'in_progress' | 'expired' | 'cancelled';
  time: string;
  icon: string;
  type: 'donation' | 'pickup' | 'claim' | 'delivery';
  description?: string;
  userId?: string;
  donationId?: string;
  pickupId?: string;
}

export const getRecentActivities = (): Activity[] => {
  return [
    { 
      id: '1', 
      title: 'Bread Donation', 
      status: 'available', 
      time: '2 hours ago', 
      icon: 'gift',
      type: 'donation',
      description: 'Freshly baked bread from local bakery'
    },
    { 
      id: '2', 
      title: 'Fruit Pickup', 
      status: 'completed', 
      time: '4 hours ago', 
      icon: 'check-circle',
      type: 'pickup',
      description: 'Seasonal fruits picked up successfully'
    },
    { 
      id: '3', 
      title: 'Vegetable Claim', 
      status: 'scheduled', 
      time: '6 hours ago', 
      icon: 'clock-o',
      type: 'claim',
      description: 'Organic vegetables claimed by charity'
    },
    { 
      id: '4', 
      title: 'Dairy Delivery', 
      status: 'in_progress', 
      time: '8 hours ago', 
      icon: 'truck',
      type: 'delivery',
      description: 'Milk and cheese being delivered'
    },
    { 
      id: '5', 
      title: 'Canned Goods', 
      status: 'available', 
      time: '1 day ago', 
      icon: 'gift',
      type: 'donation',
      description: 'Non-perishable canned food items'
    },
    { 
      id: '6', 
      title: 'Bakery Items', 
      status: 'completed', 
      time: '1 day ago', 
      icon: 'check-circle',
      type: 'pickup',
      description: 'Pastries and cakes picked up'
    },
    { 
      id: '7', 
      title: 'Frozen Meals', 
      status: 'scheduled', 
      time: '2 days ago', 
      icon: 'clock-o',
      type: 'claim',
      description: 'Prepared frozen meals for families'
    },
    { 
      id: '8', 
      title: 'Snacks Donation', 
      status: 'available', 
      time: '2 days ago', 
      icon: 'gift',
      type: 'donation',
      description: 'Healthy snacks and granola bars'
    },
    { 
      id: '9', 
      title: 'Beverages Pickup', 
      status: 'completed', 
      time: '3 days ago', 
      icon: 'check-circle',
      type: 'pickup',
      description: 'Juices and soft drinks collected'
    },
    { 
      id: '10', 
      title: 'Pantry Items', 
      status: 'in_progress', 
      time: '3 days ago', 
      icon: 'truck',
      type: 'delivery',
      description: 'Rice, pasta, and cooking essentials'
    },
    { 
      id: '11', 
      title: 'Grains Donation', 
      status: 'available', 
      time: '4 days ago', 
      icon: 'gift',
      type: 'donation',
      description: 'Whole grains and cereals'
    },
    { 
      id: '12', 
      title: 'Pasta Claim', 
      status: 'scheduled', 
      time: '4 days ago', 
      icon: 'clock-o',
      type: 'claim',
      description: 'Various pasta types claimed'
    },
    { 
      id: '13', 
      title: 'Sauces Pickup', 
      status: 'completed', 
      time: '5 days ago', 
      icon: 'check-circle',
      type: 'pickup',
      description: 'Tomato sauces and condiments'
    },
    { 
      id: '14', 
      title: 'Condiments', 
      status: 'available', 
      time: '5 days ago', 
      icon: 'gift',
      type: 'donation',
      description: 'Spices, oils, and seasonings'
    },
    { 
      id: '15', 
      title: 'Fresh Produce', 
      status: 'in_progress', 
      time: '6 days ago', 
      icon: 'truck',
      type: 'delivery',
      description: 'Fresh vegetables and fruits'
    },
    { 
      id: '16', 
      title: 'Meat Donation', 
      status: 'available', 
      time: '1 week ago', 
      icon: 'gift',
      type: 'donation',
      description: 'Frozen meat products'
    },
    { 
      id: '17', 
      title: 'Seafood Pickup', 
      status: 'completed', 
      time: '1 week ago', 
      icon: 'check-circle',
      type: 'pickup',
      description: 'Fresh seafood collected'
    },
    { 
      id: '18', 
      title: 'Desserts Claim', 
      status: 'scheduled', 
      time: '1 week ago', 
      icon: 'clock-o',
      type: 'claim',
      description: 'Cakes and desserts for events'
    },
    { 
      id: '19', 
      title: 'Beverages Delivery', 
      status: 'in_progress', 
      time: '1 week ago', 
      icon: 'truck',
      type: 'delivery',
      description: 'Coffee and tea delivery'
    },
    { 
      id: '20', 
      title: 'Organic Foods', 
      status: 'available', 
      time: '1 week ago', 
      icon: 'gift',
      type: 'donation',
      description: 'Organic and natural food items'
    }
  ];
};

export const getActivitiesByType = (type: string): Activity[] => {
  const activities = getRecentActivities();
  if (type === 'all') return activities;
  return activities.filter(activity => activity.type === type);
};

export const getActivitiesByStatus = (status: string): Activity[] => {
  const activities = getRecentActivities();
  if (status === 'all') return activities;
  return activities.filter(activity => activity.status === status);
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'available': return '#4CAF50';
    case 'completed': return '#2196F3';
    case 'scheduled': return '#FF9800';
    case 'in_progress': return '#9C27B0';
    case 'expired': return '#F44336';
    case 'cancelled': return '#757575';
    default: return '#757575';
  }
};

export const getStatusIcon = (status: string): string => {
  switch (status) {
    case 'available': return 'gift';
    case 'completed': return 'check-circle';
    case 'scheduled': return 'clock-o';
    case 'in_progress': return 'truck';
    case 'expired': return 'times-circle';
    case 'cancelled': return 'ban';
    default: return 'circle';
  }
};

export const getTypeIcon = (type: string): string => {
  switch (type) {
    case 'donation': return 'gift';
    case 'pickup': return 'truck';
    case 'claim': return 'check-circle';
    case 'delivery': return 'shipping-fast';
    default: return 'circle';
  }
}; 