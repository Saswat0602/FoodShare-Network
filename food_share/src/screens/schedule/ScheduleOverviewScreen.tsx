import React, { useState } from 'react';
import { View, TouchableOpacity, Text, ScrollView, Dimensions } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { usePickups } from '../../hooks/usePickups';
import Header from '../../components/common/Header';
import ScheduleItem from '../../components/schedule/ScheduleItem';
import { dummyPickups } from '../../data/pickups';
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

  // Use real pickup data from the data folder
  const scheduled = dummyPickups.filter(p => p.status === 'scheduled');
  const inProgress = dummyPickups.filter(p => p.status === 'in_progress' || p.status === 'picked_up' || p.status === 'in_transit');
  const completed = dummyPickups.filter(p => p.status === 'delivered');

  // Transform pickup data to match the expected format
  const scheduledData = scheduled.map(pickup => ({
    id: pickup.id,
    donation: {
      title: pickup.donation.title,
      description: pickup.donation.description || 'Food donation for pickup'
    },
    status: pickup.status,
    date: new Date(pickup.scheduledTime),
    location: `${pickup.pickupAddress.street}, ${pickup.pickupAddress.city}`
  }));

  const inProgressData = inProgress.map(pickup => ({
    id: pickup.id,
    donation: {
      title: pickup.donation.title,
      description: pickup.donation.description || 'Food donation in progress'
    },
    status: pickup.status,
    date: new Date(pickup.scheduledTime),
    location: `${pickup.pickupAddress.street}, ${pickup.pickupAddress.city}`
  }));

  const completedData = completed.map(pickup => ({
    id: pickup.id,
    donation: {
      title: pickup.donation.title,
      description: pickup.donation.description || 'Completed food donation'
    },
    status: pickup.status,
    date: new Date(pickup.scheduledTime),
    location: `${pickup.pickupAddress.street}, ${pickup.pickupAddress.city}`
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
      sectionKey: section.key,
      sectionTitle: section.title,
      sectionIcon: section.icon,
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
          <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.statHeader}>
              <MaterialCommunityIcons name="calendar-today" size={20} color="#2E7D32" />
              <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
                {finalScheduledData.length}
              </Text>
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Scheduled Today
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.statHeader}>
              <MaterialCommunityIcons name="truck" size={20} color="#1976D2" />
              <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
                {finalInProgressData.length}
              </Text>
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              In Progress
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.statHeader}>
              <MaterialCommunityIcons name="check-circle" size={20} color="#388E3C" />
              <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
                {finalCompletedData.length}
              </Text>
            </View>
            <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
              Completed
            </Text>
          </View>
        </View>

        {/* Main Categories */}
        <View style={styles.categoriesSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Categories
          </Text>

          <View style={styles.categoriesGrid}>
            {sectionItems.map((section, index) => (
              <TouchableOpacity
                key={section.key}
                style={[styles.categoryCard, { backgroundColor: theme.colors.surface }]}
                onPress={() => handleCardPress(section)}
                activeOpacity={0.7}
              >
                <View style={styles.categoryHeader}>
                  <View style={[styles.categoryIcon, { backgroundColor: section.color + '15' }]}>
                    <MaterialCommunityIcons
                      name={section.icon as any}
                      size={24}
                      color={section.color}
                    />
                  </View>
                  <View style={[styles.categoryBadge, { backgroundColor: section.color }]}>
                    <Text style={styles.categoryBadgeText}>{section.count}</Text>
                  </View>
                </View>

                <View style={styles.categoryContent}>
                  <Text style={[styles.categoryTitle, { color: theme.colors.textPrimary }]}>
                    {section.title}
                  </Text>
                  <Text style={[styles.categorySubtitle, { color: theme.colors.textSecondary }]}>
                    {section.subtitle}
                  </Text>
                </View>

                <View style={styles.categoryFooter}>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={20}
                    color={theme.colors.textSecondary}
                  />
                </View>
              </TouchableOpacity>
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
