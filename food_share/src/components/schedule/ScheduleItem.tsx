import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';
import styles from './ScheduleItemStyles';

interface ScheduleItemProps {
  item: {
    id: string;
    title: string;
    description: string;
    status: string;
    date: Date;
    location: string;
    donor?: string;
    charity?: string;
    volunteer?: string;
    category?: string;
    quantity?: string;
    unit?: string;
  };
  variant?: 'compact' | 'detailed';
  onPress?: () => void;
  showMetaInfo?: boolean;
}

const ScheduleItem: React.FC<ScheduleItemProps> = ({
  item,
  variant = 'detailed',
  onPress,
  showMetaInfo = true,
}) => {
  const { theme } = useTheme();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#2E7D32'; // Your primary green
      case 'in_progress': return '#FF6F00'; // Orange (complements green)
      case 'picked_up': return '#FF8F00'; // Amber (warm tone)
      case 'delivered': return '#4CAF50'; // Lighter green (success)
      default: return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return 'calendar-clock';
      case 'in_progress': return 'truck-fast';
      case 'picked_up': return 'package-variant';
      case 'delivered': return 'check-circle';
      default: return 'help-circle';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const statusColor = getStatusColor(item.status);

  if (variant === 'compact') {
    return (
      <TouchableOpacity
        style={[styles.compactCard, { backgroundColor: theme.colors.card }]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View style={styles.compactHeader}>
          <View style={[styles.compactIcon, { backgroundColor: statusColor + '15' }]}>
            <MaterialCommunityIcons
              name={getStatusIcon(item.status)}
              size={18}
              color={statusColor}
            />
          </View>
          <View style={styles.compactContent}>
            <Text style={[styles.compactTitle, { color: theme.colors.textPrimary }]}>
              {item.title}
            </Text>
            <Text style={[styles.compactSubtitle, { color: theme.colors.textSecondary }]}>
              {item.location} • {formatDate(item.date)}
            </Text>
          </View>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.detailedCard, { backgroundColor: theme.colors.surface }]}>
      <View style={styles.detailedHeader}>
        <View style={[styles.priorityIndicator, { backgroundColor: statusColor }]} />
        <View style={[styles.detailedIcon, { backgroundColor: statusColor + '15' }]}>
          <MaterialCommunityIcons
            name={getStatusIcon(item.status)}
            size={26}
            color={statusColor}
          />
        </View>
        <View style={styles.detailedInfo}>
          <Text style={[styles.detailedTitle, { color: theme.colors.textPrimary }]}>
            {item.title}
          </Text>
          <Text style={[styles.detailedDescription, { color: theme.colors.textSecondary }]}>
            {item.description}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {item.status.replace('_', ' ').toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.detailedDetails}>
        <View style={[styles.detailRow, { backgroundColor: statusColor + '08' }]}>
          <View style={[styles.detailIconContainer, { backgroundColor: statusColor + '15' }]}>
            <MaterialCommunityIcons name="map-marker" size={16} color={statusColor} />
          </View>
          <Text style={[styles.detailText, { color: theme.colors.textPrimary }]}>
            {item.location}
          </Text>
        </View>
        <View style={[styles.detailRow, { backgroundColor: statusColor + '08' }]}>
          <View style={[styles.detailIconContainer, { backgroundColor: statusColor + '15' }]}>
            <MaterialCommunityIcons name="clock-outline" size={16} color={statusColor} />
          </View>
          <Text style={[styles.detailText, { color: theme.colors.textPrimary }]}>
            {formatDate(item.date)}
          </Text>
        </View>
        {item.donor && (
          <View style={[styles.detailRow, { backgroundColor: statusColor + '08' }]}>
            <View style={[styles.detailIconContainer, { backgroundColor: statusColor + '15' }]}>
              <MaterialCommunityIcons name="account" size={16} color={statusColor} />
            </View>
            <Text style={[styles.detailText, { color: theme.colors.textPrimary }]}>
              Donor: {item.donor}
            </Text>
          </View>
        )}
        {item.charity && (
          <View style={[styles.detailRow, { backgroundColor: statusColor + '08' }]}>
            <View style={[styles.detailIconContainer, { backgroundColor: statusColor + '15' }]}>
              <MaterialCommunityIcons name="home" size={16} color={statusColor} />
            </View>
            <Text style={[styles.detailText, { color: theme.colors.textPrimary }]}>
              Charity: {item.charity}
            </Text>
          </View>
        )}
        {item.volunteer && (
          <View style={[styles.detailRow, { backgroundColor: statusColor + '08' }]}>
            <View style={[styles.detailIconContainer, { backgroundColor: statusColor + '15' }]}>
              <MaterialCommunityIcons name="truck" size={16} color={statusColor} />
            </View>
            <Text style={[styles.detailText, { color: theme.colors.textPrimary }]}>
              Volunteer: {item.volunteer}
            </Text>
          </View>
        )}
        {item.quantity && item.unit && item.category && (
          <View style={[styles.detailRow, { backgroundColor: statusColor + '08' }]}>
            <View style={[styles.detailIconContainer, { backgroundColor: statusColor + '15' }]}>
              <MaterialCommunityIcons name="scale" size={16} color={statusColor} />
            </View>
            <Text style={[styles.detailText, { color: theme.colors.textPrimary }]}>
              {item.quantity} {item.unit} • {item.category}
            </Text>
          </View>
        )}
      </View>

      {showMetaInfo && (
        <View style={styles.metaInfo}>
          <View style={styles.metaItem}>
            <MaterialCommunityIcons name="calendar" size={14} color={statusColor} />
            <Text style={[styles.metaText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
          {item.category && (
            <View style={styles.metaItem}>
              <MaterialCommunityIcons name="package-variant" size={14} color={statusColor} />
              <Text style={[styles.metaText, { color: statusColor }]}>
                {item.category}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default ScheduleItem; 