import React, { useState } from 'react';
import { View, TouchableOpacity, Text, ScrollView, Dimensions } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { usePickups } from '../../hooks/usePickups';
import Header from '../../components/common/Header';
import ScheduleItem from '../../components/schedule/ScheduleItem';
import { dummyPickups } from '../../data/pickups';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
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
    gradient: ['#2E7D32', '#4CAF50'],
    count: 0
  },
  { 
    key: 'inProgress', 
    title: 'In Progress', 
    subtitle: 'Active deliveries',
    icon: 'truck-fast',
    gradient: ['#FF6F00', '#FFB74D'],
    count: 0
  },
  { 
    key: 'completed', 
    title: 'Completed', 
    subtitle: 'Successful deliveries',
    icon: 'check-circle',
    gradient: ['#4CAF50', '#81C784'],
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

  console.log('Schedule Data:', {
    totalPickups: dummyPickups.length,
    scheduled: scheduled.length,
    inProgress: inProgress.length,
    completed: completed.length,
    scheduledData: scheduled.map(p => ({ id: p.id, title: p.donation.title, status: p.status }))
  });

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

  const handleCardPress = (section: any) => {
    console.log('Card pressed:', section);
    navigation.navigate('ScheduleDetails', {
      sectionKey: section.key,
      sectionTitle: section.title,
      sectionIcon: section.icon,
    });
  };



  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>  
      <Header title="Schedule" />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statsContainer}>
          <View style={styles.headerSection}>
            <View style={styles.titleContainer}>
              <MaterialCommunityIcons 
                name="truck-delivery" 
                size={28} 
                color="#2E7D32" 
                style={styles.headerIcon}
              />
              <View>
                <Text style={[styles.statsTitle, { color: theme.colors.textPrimary }]}>
                  Delivery Overview
                </Text>
                <Text style={[styles.statsSubtitle, { color: theme.colors.textSecondary }]}>
                  Track your food sharing activities
                </Text>
              </View>
            </View>
            <View style={[styles.statusIndicator, { backgroundColor: '#2E7D32' }]}>
              <MaterialCommunityIcons name="leaf" size={16} color="white" />
            </View>
          </View>
          
          {/* Quick Stats */}
          <View style={styles.quickStats}>
            <View style={[styles.statItem, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.statIconContainer, { backgroundColor: '#E8F5E8' }]}>
                <MaterialCommunityIcons name="calendar-today" size={18} color="#2E7D32" />
              </View>
              <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
                {scheduledData.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Today
              </Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.statIconContainer, { backgroundColor: '#FFF3E0' }]}>
                <MaterialCommunityIcons name="calendar-week" size={18} color="#FF6F00" />
              </View>
              <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
                {scheduledData.length + inProgressData.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                This Week
              </Text>
            </View>
            <View style={[styles.statItem, { backgroundColor: theme.colors.surface }]}>
              <View style={[styles.statIconContainer, { backgroundColor: '#E8F5E8' }]}>
                <MaterialCommunityIcons name="check-circle" size={18} color="#4CAF50" />
              </View>
              <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
                {completedData.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
                Completed
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardsContainer}>
          <View style={styles.cardsHeader}>
            <MaterialCommunityIcons name="view-list" size={20} color="#2E7D32" />
            <Text style={[styles.cardsTitle, { color: theme.colors.textPrimary }]}>
              Schedule Categories
            </Text>
          </View>
          
          {sectionItems.map((section, index) => (
            <TouchableOpacity
              key={section.key}
              style={styles.cardWrapper}
              onPress={() => handleCardPress(section)}
              activeOpacity={0.8}
            >
              <View style={[styles.cardContainer, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.cardHeader}>
                  <View style={[styles.iconContainer, { backgroundColor: section.gradient[0] + '15' }]}>
                    <MaterialCommunityIcons
                      name={section.icon as any}
                      size={24}
                      color={section.gradient[0]}
                    />
                  </View>
                  <View style={[styles.countBadge, { backgroundColor: section.gradient[0] }]}>
                    <Text style={[styles.countText, { color: 'white' }]}>{section.count}</Text>
                  </View>
                </View>
                
                <View style={styles.cardBody}>
                  <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>{section.title}</Text>
                  <Text style={[styles.cardSubtitle, { color: theme.colors.textSecondary }]}>{section.subtitle}</Text>
                </View>
                
                <View style={styles.cardFooter}>
                  <View style={[styles.actionButton, { backgroundColor: section.gradient[0] + '15' }]}>
                    <MaterialCommunityIcons
                      name="arrow-right"
                      size={16}
                      color={section.gradient[0]}
                    />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.recentSection}>
          <View style={styles.recentHeader}>
            <View style={styles.recentTitleContainer}>
              <MaterialCommunityIcons name="clock-outline" size={20} color="#2E7D32" />
              <Text style={[styles.recentTitle, { color: theme.colors.textPrimary }]}>
                Recent Activity
              </Text>
            </View>
            <View style={[styles.activityIndicator, { backgroundColor: '#2E7D32' }]}>
              <MaterialCommunityIcons name="pulse" size={12} color="white" />
            </View>
          </View>
          
          <View style={styles.recentItems}>
            {finalInProgressData.slice(0, 2).map((item, index) => (
              <ScheduleItem
                key={item.id}
                item={{
                  id: item.id,
                  title: item.donation.title,
                  description: item.donation.description || 'Food donation for pickup',
                  status: item.status,
                  date: item.date,
                  location: item.location,
                }}
                variant="compact"
                showMetaInfo={false}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default ScheduleOverviewScreen; 