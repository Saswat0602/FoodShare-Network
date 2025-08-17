import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useUserStats } from '../../hooks/useUserStats';
import { RootState } from '../../redux/store';
import { useSelector } from 'react-redux';
import { DashboardScreenStyles } from './DashboardScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { mapBackendToFrontendRole } from '../../types/auth';

const { width, height } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const { user } = useAuth();
  const { 
    totalDonations, 
    totalClaims,
    recentActivity,
    isLoading: statsLoading, 
    error: statsError,
    refetch: refetchStats
  } = useUserStats();
  
  // Convert backend role to frontend role for UI logic
  const frontendRole = user?.role ? mapBackendToFrontendRole(user.role as any) : 'donor';

  // Fetch analytics on mount - DISABLED to prevent infinite loop
  // useEffect(() => {
  //   if (user?.id) {
  //     getUserAnalytics();
  //     getDonationAnalytics();
  //     getClaimAnalytics();
  //   }
  // }, [user?.id, getUserAnalytics, getDonationAnalytics, getClaimAnalytics]);

  // Simple stats based on user role
  const getStats = () => {
    if (statsLoading) {
      return [
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
      ];
    }

    if (frontendRole === 'donor') {
      return [
        { 
          label: 'Total Donations', 
          value: totalDonations.toString(), 
          icon: 'gift', 
          color: '#4CAF50', 
          bgColor: '#E8F5E8' 
        },
        { 
          label: 'Total Claims', 
          value: totalClaims.toString(), 
          icon: 'check-circle', 
          color: '#2196F3', 
          bgColor: '#E3F2FD' 
        },
        { 
          label: 'Recent Activity', 
          value: recentActivity.length.toString(), 
          icon: 'activity', 
          color: '#FF9800', 
          bgColor: '#FFF3E0' 
        },
      ];
    } else if (frontendRole === 'recipient') {
      return [
        { 
          label: 'Total Claims', 
          value: totalClaims.toString(), 
          icon: 'check-circle', 
          color: '#2196F3', 
          bgColor: '#E3F2FD' 
        },
        { 
          label: 'Total Donations', 
          value: totalDonations.toString(), 
          icon: 'gift', 
          color: '#4CAF50', 
          bgColor: '#E8F5E8' 
        },
        { 
          label: 'Recent Activity', 
          value: recentActivity.length.toString(), 
          icon: 'activity', 
          color: '#FF9800', 
          bgColor: '#FFF3E0' 
        },
      ];
    } else if (frontendRole === 'both') {
      return [
        { 
          label: 'Total Donations', 
          value: totalDonations.toString(), 
          icon: 'gift', 
          color: '#4CAF50', 
          bgColor: '#E8F5E8' 
        },
        { 
          label: 'Total Claims', 
          value: totalClaims.toString(), 
          icon: 'check-circle', 
          color: '#2196F3', 
          bgColor: '#E3F2FD' 
        },
        { 
          label: 'Recent Activity', 
          value: recentActivity.length.toString(), 
          icon: 'activity', 
          color: '#FF9800', 
          bgColor: '#FFF3E0' 
        },
      ];
    } else {
      // Default stats for any other role
      return [
        { 
          label: 'Total Donations', 
          value: totalDonations.toString(), 
          icon: 'gift', 
          color: '#4CAF50', 
          bgColor: '#E8F5E8' 
        },
        { 
          label: 'Total Claims', 
          value: totalClaims.toString(), 
          icon: 'check-circle', 
          color: '#2196F3', 
          bgColor: '#E3F2FD' 
        },
        { 
          label: 'Recent Activity', 
          value: recentActivity.length.toString(), 
          icon: 'activity', 
          color: '#FF9800', 
          bgColor: '#FFF3E0' 
        },
      ];
    }
  };

  const getQuickActions = () => {
    if (frontendRole === 'donor') {
      return [
        { 
          label: 'Create Donation', 
          icon: 'plus', 
          action: () => navigation.navigate('CreateDonation' as never), 
          color: '#4CAF50' 
        },
        { 
          label: 'View Analytics', 
          icon: 'bar-chart', 
          action: () => navigation.navigate('Analytics' as never), 
          color: '#2196F3' 
        },
        { 
          label: 'My Donations', 
          icon: 'history', 
          action: () => navigation.navigate('MyDonations' as never), 
          color: '#FF9800' 
        },
      ];
    } else if (frontendRole === 'recipient') {
      return [
        { 
          label: 'Browse Donations', 
          icon: 'search', 
          action: () => navigation.navigate('DonationsList' as never), 
          color: '#4CAF50' 
        },
        { 
          label: 'My Claims', 
          icon: 'check-circle', 
          action: () => navigation.navigate('MyClaims' as never), 
          color: '#2196F3' 
        },
        { 
          label: 'View Analytics', 
          icon: 'bar-chart', 
          action: () => navigation.navigate('Analytics' as never), 
          color: '#FF9800' 
        },
      ];
    } else if (frontendRole === 'both') {
      return [
        { 
          label: 'Create Donation', 
          icon: 'plus', 
          action: () => navigation.navigate('CreateDonation' as never), 
          color: '#4CAF50' 
        },
        { 
          label: 'Browse Donations', 
          icon: 'search', 
          action: () => navigation.navigate('DonationsList' as never), 
          color: '#2196F3' 
        },
        { 
          label: 'My Activity', 
          icon: 'history', 
          action: () => navigation.navigate('Profile' as never), 
          color: '#FF9800' 
        },
      ];
    } else if (frontendRole === 'volunteer') {
      return [
        { 
          label: 'Available Pickups', 
          icon: 'truck', 
          action: () => navigation.navigate('PickupsList' as never), 
          color: '#4CAF50' 
        },
        { 
          label: 'My Schedule', 
          icon: 'calendar', 
          action: () => navigation.navigate('Schedule' as never), 
          color: '#2196F3' 
        },
        { 
          label: 'View Analytics', 
          icon: 'bar-chart', 
          action: () => navigation.navigate('Analytics' as never), 
          color: '#FF9800' 
        },
      ];
    } else {
      return [
        { 
          label: 'Browse Donations', 
          icon: 'search', 
          action: () => navigation.navigate('DonationsList' as never), 
          color: '#4CAF50' 
        },
        { 
          label: 'View Analytics', 
          icon: 'bar-chart', 
          action: () => navigation.navigate('Analytics' as never), 
          color: '#2196F3' 
        },
        { 
          label: 'Profile', 
          icon: 'person', 
          action: () => navigation.navigate('Profile' as never), 
          color: '#FF9800' 
        },
      ];
    }
  };

  // Mock recent activity data
  const recentActivity = [
    {
      id: '1',
      title: 'Donation created successfully',
      time: '2 hours ago',
      status: 'completed',
      icon: 'gift',
      color: '#4CAF50'
    },
    {
      id: '2',
      title: 'Pickup scheduled for tomorrow',
      time: '4 hours ago',
      status: 'scheduled',
      icon: 'calendar',
      color: '#2196F3'
    },
    {
      id: '3',
      title: 'Claim approved',
      time: '1 day ago',
      status: 'completed',
      icon: 'check-circle',
      color: '#4CAF50'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#4CAF50';
      case 'scheduled': return '#2196F3';
      case 'in_progress': return '#FF9800';
      case 'cancelled': return '#F44336';
      default: return '#757575';
    }
  };

  const getStatusIcon = (icon: string) => {
    return icon;
  };

  return (
    <View style={[DashboardScreenStyles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Error Display */}
      {statsError && (
        <View style={[DashboardScreenStyles.errorContainer, { backgroundColor: theme.colors.error + '10' }]}>
          <MaterialIcons name="error" size={16} color={theme.colors.error} />
          <Text style={[DashboardScreenStyles.errorText, { color: theme.colors.error }]}>
            {statsError}
          </Text>
          <TouchableOpacity onPress={() => refetchStats()}>
            <MaterialIcons name="refresh" size={16} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      )}

      <ScrollView 
        style={DashboardScreenStyles.container}
        refreshControl={
          <RefreshControl
            refreshing={statsLoading}
            onRefresh={() => refetchStats()}
            colors={[theme.colors.primary]}
          />
        }
      >
        {/* Header */}
        <View style={DashboardScreenStyles.header}>
          <View style={DashboardScreenStyles.headerContent}>
            <View>
              <Text style={[DashboardScreenStyles.greeting, { color: theme.colors.textSecondary }]}>
                Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}
              </Text>
              <Text style={[DashboardScreenStyles.userName, { color: theme.colors.textPrimary }]}>
                {`${user?.profile?.firstName || ''} ${user?.profile?.lastName || ''}`.trim() || 'User'}
              </Text>
            </View>
                          <TouchableOpacity
                style={[DashboardScreenStyles.profileButton, { backgroundColor: theme.colors.primary }]}
                onPress={() => console.log('Navigate to Profile')}
              >
              <MaterialIcons name="person" size={18} color={theme.colors.onPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={DashboardScreenStyles.statsContainer}>
          {getStats().map((stat, index) => (
            <View key={index} style={[DashboardScreenStyles.statCard, { backgroundColor: stat.bgColor }]}>
              <View style={[DashboardScreenStyles.activityIcon, { backgroundColor: stat.color + '20' }]}>
                <MaterialIcons name={stat.icon} size={20} color={stat.color} />
              </View>
              <Text style={[DashboardScreenStyles.statValue, { color: stat.color }]}>
                {stat.value}
              </Text>
              <Text style={[DashboardScreenStyles.statLabel, { color: theme.colors.textSecondary }]}>
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={DashboardScreenStyles.quickActionsContainer}>
          <Text style={[DashboardScreenStyles.quickActionsTitle, { color: theme.colors.textPrimary }]}>
            Quick Actions
          </Text>
          <View style={DashboardScreenStyles.quickActionsGrid}>
            {getQuickActions().map((action, index) => (
              <TouchableOpacity
                key={index}
                style={DashboardScreenStyles.quickActionCard}
                onPress={action.action}
                activeOpacity={0.7}
              >
                <View style={[DashboardScreenStyles.quickActionIcon, { backgroundColor: action.color + '20' }]}>
                  <MaterialIcons name={action.icon} size={20} color={action.color} />
                </View>
                <Text style={[DashboardScreenStyles.quickActionLabel, { color: theme.colors.textPrimary }]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={DashboardScreenStyles.recentActivityContainer}>
          <Text style={[DashboardScreenStyles.recentActivityTitle, { color: theme.colors.textPrimary }]}>
            Recent Activity
          </Text>
          {recentActivity.map((item) => (
            <View key={item.id} style={DashboardScreenStyles.activityItem}>
              <View style={[DashboardScreenStyles.activityIcon, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                <MaterialIcons name={getStatusIcon(item.icon)} size={20} color={getStatusColor(item.status)} />
              </View>
              <View style={DashboardScreenStyles.activityContent}>
                <Text style={[DashboardScreenStyles.activityTitle, { color: theme.colors.textPrimary }]}>
                  {item.title}
                </Text>
                <Text style={[DashboardScreenStyles.activityTime, { color: theme.colors.textSecondary }]}>
                  {item.time}
                </Text>
              </View>
              <View style={[DashboardScreenStyles.activityStatus, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                <Text style={{ color: getStatusColor(item.status), fontSize: 10, fontWeight: '500' }}>
                  {item.status}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default DashboardScreen;
