import { useTheme } from '../../contexts/ThemeContext';

export const getScheduleStatusColor = (status: string) => {
  switch (status) {
    case 'scheduled': return '#2E7D32'; // Your primary green
    case 'in_progress': return '#FF6F00'; // Orange (complements green)
    case 'picked_up': return '#FF8F00'; // Amber (warm tone)
    case 'delivered': return '#4CAF50'; // Lighter green (success)
    default: return '#6b7280'; // Gray for unknown
  }
};

export const getScheduleStatusIcon = (status: string) => {
  switch (status) {
    case 'scheduled': return 'calendar-clock';
    case 'in_progress': return 'truck-fast';
    case 'picked_up': return 'package-variant';
    case 'delivered': return 'check-circle';
    default: return 'help-circle';
  }
};

export const formatScheduleDate = (date: Date) => {
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getScheduleStatusGradient = (status: string) => {
  switch (status) {
    case 'scheduled': return ['#2E7D32', '#4CAF50']; // Green gradient
    case 'in_progress': return ['#FF6F00', '#FFB74D']; // Orange gradient
    case 'picked_up': return ['#FF8F00', '#FFCC02']; // Amber gradient
    case 'delivered': return ['#4CAF50', '#81C784']; // Light green gradient
    default: return ['#757575', '#9E9E9E']; // Gray gradient
  }
}; 