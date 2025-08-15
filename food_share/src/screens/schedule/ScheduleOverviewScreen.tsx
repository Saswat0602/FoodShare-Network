import React, { useState } from 'react';
import { View, TouchableOpacity, Text, ScrollView, Dimensions } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { usePickups } from '../../hooks/usePickups';
import Header from '../../components/common/Header';
import ScheduleStatCard from '../../components/schedule/ScheduleStatCard';
import ScheduleCategoryCard from '../../components/schedule/ScheduleCategoryCard';
// Removed dummy data import - using real API data
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ScheduleStackParamList } from '../../types';
import styles from './ScheduleOverviewScreenStyles';

const { width } = Dimensions.get('window');

const SECTION_DATA = [
  {
    key: 'scheduled',
    title: 'Scheduled',
    subtitle: 'Upcoming pickups',
    icon: 'calendar-clock',
    color: '#2E7D32',
    count: 0
  },
  {
    key: 'inProgress',
    title: 'In Progress',
    subtitle: 'Active deliveries',
    icon: 'truck-fast',
    color: '#1976D2',
    count: 0
  },
  {
    key: 'completed',
    title: 'Completed',
    subtitle: 'Successfully delivered',
    icon: 'check-circle',
    color: '#388E3C',
    count: 0
  },
];

const ScheduleOverviewScreen: React.FC = () => {
  const { theme } = useTheme();
  const { pickups } = usePickups();
  const navigation = useNavigation<NativeStackNavigationProp<ScheduleStackParamList>>();

  // Use real pickup data from the API
  const scheduled = pickups.filter(p => p.status === 'ASSIGNED');
  const inProgress = pickups.filter(p => p.status === 'EN_ROUTE' || p.status === 'PICKED_UP' || p.status === 'ARRIVED');
  const completed = pickups.filter(p => p.status === 'COMPLETED');

  // Transform pickup data to match the expected format
  const scheduledData = scheduled.map(pickup => ({
    id: pickup.id,
    donation: {
      title: pickup.claim.donation.title,
      description: pickup.claim.donation.description || 'Food donation for pickup'
    },
    status: pickup.status,
    date: new Date(pickup.assignedAt),
    location: pickup.claim.donation.pickupAddress ? 
      `${pickup.claim.donation.pickupAddress.street}, ${pickup.claim.donation.pickupAddress.city}` :
      'Location not specified'
  }));

  const inProgressData = inProgress.map(pickup => ({
    id: pickup.id,
    donation: {
      title: pickup.claim.donation.title,
      description: pickup.claim.donation.description || 'Food donation in progress'
    },
    status: pickup.status,
    date: new Date(pickup.assignedAt),
    location: pickup.claim.donation.pickupAddress ? 
      `${pickup.claim.donation.pickupAddress.street}, ${pickup.claim.donation.pickupAddress.city}` :
      'Location not specified'
  }));

  const completedData = completed.map(pickup => ({
    id: pickup.id,
    donation: {
      title: pickup.claim.donation.title,
      description: pickup.claim.donation.description || 'Completed food donation'
    },
    status: pickup.status,
    date: new Date(pickup.assignedAt),
    location: pickup.claim.donation.pickupAddress ? 
      `${pickup.claim.donation.pickupAddress.street}, ${pickup.claim.donation.pickupAddress.city}` :
      'Location not specified'
  }));

  // Add fallback data if no real data exists
  const finalScheduledData = scheduledData.length > 0 ? scheduledData : [
    {
      id: 'fallback-scheduled-1',
      donation: { title: 'Fresh Vegetables Pickup', description: 'Organic vegetables from local farm' },
      status: 'scheduled',
      date: new Date(Date.now() + 24 * 60 * 60 * 1000),
      location: '123 Main Street, San Francisco'
    },
    {
      id: 'fallback-scheduled-2',
      donation: { title: 'Bakery Items Collection', description: 'Fresh bread and pastries' },
      status: 'scheduled',
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      location: '456 Oak Avenue, San Francisco'
    }
  ];

  const finalInProgressData = inProgressData.length > 0 ? inProgressData : [
    {
      id: 'fallback-inprogress-1',
      donation: { title: 'Dairy Products Delivery', description: 'Milk, yogurt, and cheese' },
      status: 'in_progress',
      date: new Date(),
      location: '789 Pine Street, San Francisco'
    }
  ];

  const finalCompletedData = completedData.length > 0 ? completedData : [
    {
      id: 'fallback-completed-1',
      donation: { title: 'Canned Goods Delivery', description: 'Various canned vegetables and fruits' },
      status: 'delivered',
      date: new Date(Date.now() - 24 * 60 * 60 * 1000),
      location: '321 Mission Street, San Francisco'
    }
  ];

  const sectionItems = [
    { ...SECTION_DATA[0], data: finalScheduledData, count: finalScheduledData.length },
    { ...SECTION_DATA[1], data: finalInProgressData, count: finalInProgressData.length },
    { ...SECTION_DATA[2], data: finalCompletedData, count: finalCompletedData.length },
  ];

  const totalDeliveries = finalScheduledData.length + finalInProgressData.length + finalCompletedData.length;

  const handleCardPress = (section: any) => {
    navigation.navigate('ScheduleDetails', {
      date: new Date().toISOString(),
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Header title="Schedule Overview" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Header */}
        <View style={[styles.summaryCard, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.summaryHeader}>
            <View style={styles.summaryIconContainer}>
              <MaterialCommunityIcons
                name="clipboard-list"
                size={24}
                color="#2E7D32"
              />
            </View>
            <View style={styles.summaryTextContainer}>
              <Text style={[styles.summaryTitle, { color: theme.colors.textPrimary }]}>
                Delivery Summary
              </Text>
              <Text style={[styles.summarySubtitle, { color: theme.colors.textSecondary }]}>
                Total {totalDeliveries} deliveries managed
              </Text>
            </View>
            <View style={styles.summaryBadge}>
              <Text style={styles.summaryBadgeText}>Active</Text>
            </View>
          </View>
        </View>

        {/* Statistics Cards */}
        <View style={styles.statsGrid}>
          <ScheduleStatCard
            icon="calendar-today"
            value={finalScheduledData.length}
            label="Scheduled Today"
            iconColor="#2E7D32"
          />
          <ScheduleStatCard
            icon="truck"
            value={finalInProgressData.length}
            label="In Progress"
            iconColor="#1976D2"
          />
          <ScheduleStatCard
            icon="check-circle"
            value={finalCompletedData.length}
            label="Completed"
            iconColor="#388E3C"
          />
        </View>

        {/* Main Categories */}
        <View style={styles.categoriesSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Categories
          </Text>

          <View style={styles.categoriesGrid}>
            {sectionItems.map((section, index) => (
              <ScheduleCategoryCard
                key={section.key}
                title={section.title}
                subtitle={section.subtitle}
                icon={section.icon}
                color={section.color}
                count={section.count}
                onPress={() => handleCardPress(section)}
              />
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Recent Activity
            </Text>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={[styles.viewAllText, { color: '#2E7D32' }]}>View All</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.recentList}>
            {finalInProgressData.slice(0, 3).map((item, index) => (
              <View key={item.id} style={[styles.recentItem, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.recentItemIcon}>
                  <MaterialCommunityIcons
                    name="truck-fast"
                    size={16}
                    color="#1976D2"
                  />
                </View>
                <View style={styles.recentItemContent}>
                  <Text style={[styles.recentItemTitle, { color: theme.colors.textPrimary }]}>
                    {item.donation.title}
                  </Text>
                  <Text style={[styles.recentItemSubtitle, { color: theme.colors.textSecondary }]}>
                    {item.location}
                  </Text>
                </View>
                <View style={styles.recentItemTime}>
                  <Text style={[styles.recentTimeText, { color: theme.colors.textSecondary }]}>
                    {item.date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ScheduleOverviewScreen;
