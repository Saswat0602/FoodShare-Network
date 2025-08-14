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
import { useProfile } from '../../hooks/useProfile';
import { useDonations } from '../../hooks/useDonations';
import { useClaims } from '../../hooks/useClaims';
import { usePickups } from '../../hooks/usePickups';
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
  const { 
    user, 
    analytics, 
    loading: profileLoading, 
    error: profileError,
    fetchAnalytics 
  } = useProfile();
  
  // Convert backend role to frontend role for UI logic
  const frontendRole = user?.role ? mapBackendToFrontendRole(user.role) : 'donor';

  // Fetch analytics on mount
  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user, fetchAnalytics]);

  // Role-based stats with analytics data
  const getStats = () => {
    if (!analytics) {
      return [
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
        { label: 'Loading...', value: '...', icon: 'spinner', color: '#757575', bgColor: '#F5F5F5' },
      ];
    }

    if (frontendRole === 'donor') {
      return [
        { label: 'Total Donations', value: analytics.totalDonations.toString(), icon: 'gift', color: '#4CAF50', bgColor: '#E8F5E8' },
        { label: 'Carbon Saved', value: `${analytics.totalCarbonSaved.toFixed(1)}kg`, icon: 'leaf', color: '#8BC34A', bgColor: '#F1F8E9' },
        { label: 'Rating', value: analytics.averageRating.toFixed(1), icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    } else if (frontendRole === 'recipient') {
      return [
        { label: 'Total Claims', value: analytics.totalClaims.toString(), icon: 'check-circle', color: '#2196F3', bgColor: '#E3F2FD' },
        { label: 'People Helped', value: analytics.totalPeopleHelped.toString(), icon: 'users', color: '#FF9800', bgColor: '#FFF3E0' },
        { label: 'Impact Score', value: analytics.impactScore.toFixed(1), icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    } else if (frontendRole === 'both') {
      return [
        { label: 'Donations Made', value: analytics.totalDonations.toString(), icon: 'gift', color: '#4CAF50', bgColor: '#E8F5E8' },
        { label: 'Claims Received', value: analytics.totalClaims.toString(), icon: 'check-circle', color: '#2196F3', bgColor: '#E3F2FD' },
        { label: 'Total Impact', value: (analytics.totalDonations + analytics.totalClaims).toString(), icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    } else if (frontendRole === 'volunteer') {
      return [
        { label: 'Volunteer Hours', value: analytics.totalVolunteerHours.toFixed(1), icon: 'heart', color: '#9C27B0', bgColor: '#F3E5F5' },
        { label: 'Total Points', value: analytics.totalPoints.toString(), icon: 'star', color: '#4CAF50', bgColor: '#E8F5E8' },
        { label: 'Rating', value: analytics.averageRating.toFixed(1), icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    } else {
      return [
        { label: 'Volunteer Hours', value: analytics.totalVolunteerHours.toFixed(1), icon: 'heart', color: '#9C27B0', bgColor: '#F3E5F5' },
        { label: 'Total Points', value: analytics.totalPoints.toString(), icon: 'star', color: '#4CAF50', bgColor: '#E8F5E8' },
        { label: 'Rating', value: analytics.averageRating.toFixed(1), icon: 'star', color: '#FFC107', bgColor: '#FFF8E1' },
      ];
    }
  };

  const getQuickActions = () => {
    if (frontendRole === 'donor') {
      return [
        { label: 'Create Donation', icon: 'plus', action: () => console.log('Navigate to CreateDonation'), color: '#4CAF50' },
        { label: 'View Analytics', icon: 'bar-chart', action: () => console.log('Navigate to Analytics'), color: '#2196F3' },
        { label: 'My Donations', icon: 'history', action: () => console.log('Navigate to MyDonations'), color: '#FF9800' },
      ];
    } else if (frontendRole === 'recipient') {
      return [
        { label: 'Browse Donations', icon: 'gift', action: () => console.log('Navigate to DonationsList'), color: '#4CAF50' },
        { label: 'Pickup Schedule', icon: 'calendar', action: () => console.log('Navigate to ScheduleOverview'), color: '#2196F3' },
        { label: 'My Claims', icon: 'check-circle', action: () => console.log('Navigate to MyClaims'), color: '#FF9800' },
      ];
    } else if (frontendRole === 'both') {
      return [
        { label: 'Create Donation', icon: 'plus', action: () => console.log('Navigate to CreateDonation'), color: '#4CAF50' },
        { label: 'Browse Donations', icon: 'gift', action: () => console.log('Navigate to DonationsList'), color: '#2196F3' },
        { label: 'My Activity', icon: 'history', action: () => console.log('Navigate to MyActivity'), color: '#FF9800' },
      ];
    } else if (frontendRole === 'volunteer') {
      return [
        { label: 'Available Pickups', icon: 'truck', action: () => console.log('Navigate to Pickups'), color: '#9C27B0' },
        { label: 'Route Planner', icon: 'map-marker', action: () => console.log('Navigate to RoutePlanner'), color: '#2196F3' },
        { label: 'Volunteer Hours', icon: 'heart', action: () => console.log('Navigate to VolunteerHours'), color: '#4CAF50' },
      ];
    } else {
      return [
        { label: 'Available Pickups', icon: 'truck', action: () => console.log('Navigate to Pickups'), color: '#9C27B0' },
        { label: 'Route Planner', icon: 'map-marker', action: () => console.log('Navigate to RoutePlanner'), color: '#2196F3' },
        { label: 'Volunteer Hours', icon: 'heart', action: () => console.log('Navigate to VolunteerHours'), color: '#4CAF50' },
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
      {profileError && (
        <View style={[DashboardScreenStyles.errorContainer, { backgroundColor: theme.colors.error + '10' }]}>
          <MaterialIcons name="error" size={16} color={theme.colors.error} />
          <Text style={[DashboardScreenStyles.errorText, { color: theme.colors.error }]}>
            {profileError}
          </Text>
          <TouchableOpacity onPress={() => fetchAnalytics()}>
            <MaterialIcons name="refresh" size={16} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      )}

      <ScrollView 
        style={DashboardScreenStyles.container}
        refreshControl={
          <RefreshControl
            refreshing={profileLoading}
            onRefresh={() => fetchAnalytics()}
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
