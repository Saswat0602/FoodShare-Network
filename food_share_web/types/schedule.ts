// Schedule-related types

export interface Schedule {
  id: string;
  type: 'donation' | 'pickup' | 'delivery' | 'claim';
  title: string;
  description?: string;
  dateTime: string;
  location: {
    address: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  participants?: {
    donor?: {
      id: string;
      name: string;
      avatar?: string;
    };
    recipient?: {
      id: string;
      name: string;
      avatar?: string;
    };
  };
  notes?: string;
  reminder?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleStats {
  total: number;
  upcoming: number;
  completed: number;
  cancelled: number;
  thisWeek: number;
  thisMonth: number;
}

export interface ScheduleFilter {
  type?: 'all' | 'donation' | 'pickup' | 'delivery' | 'claim';
  status?: 'all' | 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  dateRange?: {
    start: string;
    end: string;
  };
}

export type ScheduleType = 'donation' | 'pickup' | 'delivery' | 'claim';
export type ScheduleStatus = 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
