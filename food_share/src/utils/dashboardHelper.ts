import { FrontendRole } from '../types/auth';

export interface StatItem {
  label: string;
  value: string;
  icon: string;
  iconType: 'community' | 'material';
  color: string;
  bgColor: string;
}

export interface QuickAction {
  label: string;
  icon: string;
  iconType: 'community' | 'material';
  action: () => void;
  color: string;
}

// Role-based stats configuration
const STATS_CONFIG = {
  donor: [
    {
      label: 'Total Donations',
      icon: 'gift',
      iconType: 'community' as const,
      color: '#4CAF50',
      bgColor: '#E8F5E8'
    },
    {
      label: 'Total Claims',
      icon: 'check-circle',
      iconType: 'community' as const,
      color: '#2196F3',
      bgColor: '#E3F2FD'
    },
    {
      label: 'Recent Activity',
      icon: 'chart-line',
      iconType: 'community' as const,
      color: '#FF9800',
      bgColor: '#FFF3E0'
    }
  ],
  recipient: [
    {
      label: 'Total Claims',
      icon: 'check-circle',
      iconType: 'community' as const,
      color: '#2196F3',
      bgColor: '#E3F2FD'
    },
    {
      label: 'Total Donations',
      icon: 'gift',
      iconType: 'community' as const,
      color: '#4CAF50',
      bgColor: '#E8F5E8'
    },
    {
      label: 'Recent Activity',
      icon: 'chart-line',
      iconType: 'community' as const,
      color: '#FF9800',
      bgColor: '#FFF3E0'
    }
  ],
  both: [
    {
      label: 'Total Donations',
      icon: 'gift',
      iconType: 'community' as const,
      color: '#4CAF50',
      bgColor: '#E8F5E8'
    },
    {
      label: 'Total Claims',
      icon: 'check-circle',
      iconType: 'community' as const,
      color: '#2196F3',
      bgColor: '#E3F2FD'
    },
    {
      label: 'Recent Activity',
      icon: 'chart-line',
      iconType: 'community' as const,
      color: '#FF9800',
      bgColor: '#FFF3E0'
    }
  ],
  volunteer: [
    {
      label: 'Pickups Completed',
      icon: 'truck-delivery',
      iconType: 'community' as const,
      color: '#4CAF50',
      bgColor: '#E8F5E8'
    },
    {
      label: 'Hours Volunteered',
      icon: 'clock-outline',
      iconType: 'community' as const,
      color: '#2196F3',
      bgColor: '#E3F2FD'
    },
    {
      label: 'Recent Activity',
      icon: 'chart-line',
      iconType: 'community' as const,
      color: '#FF9800',
      bgColor: '#FFF3E0'
    }
  ]
} as const;

// Role-based quick actions configuration
const QUICK_ACTIONS_CONFIG = {
  donor: [
    {
      label: 'Create Donation',
      icon: 'plus',
      iconType: 'community' as const,
      color: '#4CAF50'
    },
    {
      label: 'View Analytics',
      icon: 'chart-line',
      iconType: 'community' as const,
      color: '#2196F3'
    },
    {
      label: 'My Donations',
      icon: 'history',
      iconType: 'community' as const,
      color: '#FF9800'
    }
  ],
  recipient: [
    {
      label: 'Browse Donations',
      icon: 'magnify',
      iconType: 'community' as const,
      color: '#4CAF50'
    },
    {
      label: 'My Claims',
      icon: 'check-circle',
      iconType: 'community' as const,
      color: '#2196F3'
    },
    {
      label: 'View Analytics',
      icon: 'chart-line',
      iconType: 'community' as const,
      color: '#FF9800'
    }
  ],
  both: [
    {
      label: 'Create Donation',
      icon: 'plus',
      iconType: 'community' as const,
      color: '#4CAF50'
    },
    {
      label: 'Browse Donations',
      icon: 'magnify',
      iconType: 'community' as const,
      color: '#2196F3'
    },
    {
      label: 'My Activity',
      icon: 'history',
      iconType: 'community' as const,
      color: '#FF9800'
    }
  ],
  volunteer: [
    {
      label: 'Available Pickups',
      icon: 'truck',
      iconType: 'community' as const,
      color: '#4CAF50'
    },
    {
      label: 'View Analytics',
      icon: 'chart-line',
      iconType: 'community' as const,
      color: '#2196F3'
    },
    {
      label: 'My Activity',
      icon: 'history',
      iconType: 'community' as const,
      color: '#FF9800'
    }
  ]
} as const;

// Loading stats configuration
const LOADING_STATS: StatItem[] = [
  {
    label: 'Loading...',
    value: '...',
    icon: 'loading',
    iconType: 'community',
    color: '#757575',
    bgColor: '#F5F5F5'
  },
  {
    label: 'Loading...',
    value: '...',
    icon: 'loading',
    iconType: 'community',
    color: '#757575',
    bgColor: '#F5F5F5'
  },
  {
    label: 'Loading...',
    value: '...',
    icon: 'loading',
    iconType: 'community',
    color: '#757575',
    bgColor: '#F5F5F5'
  }
];

// Navigation action mappings
const NAVIGATION_ACTIONS = {
  'Create Donation': { screen: 'Donations', params: { screen: 'CreateDonation' } },
  'View Analytics': { screen: 'Home', params: { screen: 'Analytics' } },
  'My Donations': { screen: 'Donations', params: { screen: 'DonationsList' } },
  'Browse Donations': { screen: 'Donations', params: { screen: 'DonationsList' } },
  'My Claims': { screen: 'Claims', params: { screen: 'ClaimsList' } },
  'My Activity': { screen: 'Profile', params: undefined },
  'Available Pickups': { screen: 'Matching', params: undefined }
} as const;

/**
 * Get stats configuration based on user role and data
 */
export const getStatsConfig = (
  role: FrontendRole,
  isLoading: boolean,
  data: {
    totalDonations: number;
    totalClaims: number;
    recentActivityLength: number;
  }
): StatItem[] => {
  if (isLoading) {
    return LOADING_STATS;
  }

  const config = STATS_CONFIG[role] || STATS_CONFIG.both;
  
  return config.map((stat, index) => {
    let value = '0';
    
    switch (index) {
      case 0:
        value = role === 'recipient' ? data.totalClaims.toString() : data.totalDonations.toString();
        break;
      case 1:
        value = role === 'recipient' ? data.totalDonations.toString() : data.totalClaims.toString();
        break;
      case 2:
        value = data.recentActivityLength.toString();
        break;
      default:
        value = '0';
    }

    return {
      ...stat,
      value
    };
  });
};

/**
 * Get quick actions configuration based on user role
 */
export const getQuickActionsConfig = (
  role: FrontendRole,
  navigation: any
): QuickAction[] => {
  const config = QUICK_ACTIONS_CONFIG[role] || QUICK_ACTIONS_CONFIG.both;
  
  return config.map(action => ({
    ...action,
    action: () => {
      const route = NAVIGATION_ACTIONS[action.label as keyof typeof NAVIGATION_ACTIONS];
      if (route) {
        if (typeof route === 'string') {
          navigation.navigate(route as never);
        } else {
          navigation.navigate(route.screen as never, route.params as never);
        }
      }
    }
  }));
};

/**
 * Get greeting based on current time
 */
export const getGreeting = (): string => {
  const hour = new Date().getHours();
  
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

/**
 * Get user display name
 */
export const getUserDisplayName = (user: any): string => {
  const firstName = user?.profile?.firstName || '';
  const lastName = user?.profile?.lastName || '';
  const fullName = `${firstName} ${lastName}`.trim();
  
  return fullName || 'User';
};
