import React from 'react';
import { Text, StyleSheet, View, TouchableOpacity } from 'react-native';
import Card from '../common/Card';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface ScheduleSectionProps {
  title: string;
  data: any[];
  icon: string;
  delay?: number;
  onItemPress?: (item: any) => void;
}

const ScheduleSection: React.FC<ScheduleSectionProps> = ({ 
  title, 
  data, 
  icon, 
  delay = 0,
  onItemPress 
}) => {
  const { theme } = useTheme();

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return '#2E7D32';
      case 'in_progress': return '#FF6F00';
      case 'delivered': return '#4CAF50';
      default: return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'scheduled': return 'calendar-clock';
      case 'in_progress': return 'truck-fast';
      case 'delivered': return 'check-circle';
      default: return 'help-circle';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialCommunityIcons
          name={icon as any}
          size={20}
          color={getStatusColor('scheduled')}
        />
        <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
          {title}
        </Text>
        <View style={[styles.countBadge, { backgroundColor: getStatusColor('scheduled') }]}>
          <Text style={[styles.countText, { color: 'white' }]}>
            {data.length}
          </Text>
        </View>
      </View>

      <View style={styles.itemsContainer}>
        {data.map((item, index) => (
          <TouchableOpacity
            key={item.id}
            style={[styles.itemCard, { backgroundColor: theme.colors.surface }]}
            onPress={() => onItemPress?.(item)}
            activeOpacity={0.7}
          >
            <View style={styles.itemHeader}>
              <View style={[styles.itemIconContainer, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                <MaterialCommunityIcons
                  name={getStatusIcon(item.status)}
                  size={18}
                  color={getStatusColor(item.status)}
                />
              </View>
              <View style={styles.itemInfo}>
                <Text style={[styles.itemTitle, { color: theme.colors.textPrimary }]}>
                  {item.donation?.title || 'Untitled Pickup'}
                </Text>
                <Text style={[styles.itemDescription, { color: theme.colors.textSecondary }]}>
                  {item.donation?.description || 'No description available'}
                </Text>
              </View>
            </View>

            <View style={styles.itemDetails}>
              <View style={styles.detailRow}>
                <MaterialCommunityIcons 
                  name="map-marker" 
                  size={14} 
                  color={theme.colors.textSecondary} 
                />
                <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
                  {(item as any).location || 'Location not specified'}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <MaterialCommunityIcons 
                  name="clock-outline" 
                  size={14} 
                  color={theme.colors.textSecondary} 
                />
                <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
                  {formatDate((item as any).date || new Date())}
                </Text>
              </View>
            </View>

            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
              <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                {item.status.replace('_', ' ').toUpperCase()}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {data.length === 0 && (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons
            name="inbox-outline"
            size={40}
            color={theme.colors.textSecondary}
          />
          <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
            No {title.toLowerCase()} pickups
          </Text>
          <Text style={[styles.emptySubtext, { color: theme.colors.textHint }]}>
            Check back later for updates
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
    flex: 1,
  },
  countBadge: {
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  countText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  itemsContainer: {
    gap: 12,
  },
  itemCard: {
    borderRadius: 12,
    padding: 14,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    marginBottom: 8,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 3,
  },
  itemDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  itemDetails: {
    gap: 6,
    marginBottom: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 13,
    marginLeft: 6,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
  },
});

export default ScheduleSection; 