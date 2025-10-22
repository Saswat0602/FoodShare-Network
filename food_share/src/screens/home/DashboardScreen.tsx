import React, { useState, useEffect, useRef } from 'react';

import { logger } from '../../utils/logger';
import {  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useUserStats } from '../../hooks/useUserStats';
import { RootState } from '../../redux/store';
import { useSelector } from 'react-redux';
import { DashboardScreenStyles } from './DashboardScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { mapBackendToFrontendRole } from '../../types/auth';
import { 
  getStatsConfig, 
  getQuickActionsConfig, 
  getGreeting, 
  getUserDisplayName,
  type StatItem,
  type QuickAction 
} from '../../utils/dashboardHelper';

const { width, height } = Dimensions.get('window');

const DashboardScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { 
    totalDonations, 
    totalClaims,
    recentActivity,
    isLoading: statsLoading, 
    error: statsError,
    refetch: refetchStats
  } = useUserStats();

  // Add loading timeout state
  const [showFallback, setShowFallback] = useState(false);
  const loadingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  // Convert backend role to frontend role for UI logic
  const frontendRole = user?.role ? mapBackendToFrontendRole(user.role as any) : 'donor';
  
  // Handle loading timeout - show fallback after 10 seconds
  useEffect(() => {
    if (statsLoading && !statsError) {
      // Clear any existing timeout
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
      
      // Set new timeout
      loadingTimeoutRef.current = setTimeout(() => {
        setShowFallback(true);
      }, 10000); // 10 seconds
    } else {
      // Clear timeout if not loading or if there's an error
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
        loadingTimeoutRef.current = null;
      }
      setShowFallback(false);
    }
    
    // Cleanup on unmount
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, [statsLoading, statsError]);

  // Get stats and quick actions using helper functions
  const stats = getStatsConfig(
    frontendRole,
    statsLoading && !showFallback, // Don't show loading if we're showing fallback
    {
      totalDonations: showFallback ? 0 : totalDonations,
      totalClaims: showFallback ? 0 : totalClaims,
      recentActivityLength: showFallback ? 0 : recentActivity.length
    }
  );

  const quickActions = getQuickActionsConfig(frontendRole, navigation);

  // Use recentActivity from useUserStats hook instead of mock data

  // Status color helper for activity items
  const getActivityColor = (type: 'donation' | 'claim') => {
    return type === 'donation' ? '#4CAF50' : '#2196F3';
  };

  return (
    <View style={[DashboardScreenStyles.container, { backgroundColor: theme.colors.background, paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Error Display - Only show non-auth errors */}
      {statsError && !statsError.toString().includes('401') && !statsError.toString().includes('403') && (
        <View style={[DashboardScreenStyles.errorContainer, { backgroundColor: theme.colors.error + '10' }]}>
          <MaterialCommunityIcons name="alert-circle" size={16} color={theme.colors.error} />
          <Text style={[DashboardScreenStyles.errorText, { color: theme.colors.error }]}>
            {statsError?.toString() || 'An error occurred'}
          </Text>
          <TouchableOpacity onPress={() => {
            try {
              refetchStats();
            } catch (error) {
              logger.error('Error refetching stats:', error);
            }
          }}>
            <MaterialCommunityIcons name="refresh" size={16} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      )}

      {/* Loading Timeout Fallback */}
      {showFallback && !statsError && (
        <View style={[DashboardScreenStyles.errorContainer, { backgroundColor: theme.colors.warning + '10' }]}>
          <MaterialCommunityIcons name="clock-outline" size={16} color={theme.colors.warning} />
          <Text style={[DashboardScreenStyles.errorText, { color: theme.colors.warning }]}>
            Stats are taking longer than expected. Showing cached data.
          </Text>
          <TouchableOpacity onPress={() => {
            setShowFallback(false);
            try {
              refetchStats();
            } catch (error) {
              logger.error('Error refetching stats:', error);
            }
          }}>
            <MaterialCommunityIcons name="refresh" size={16} color={theme.colors.warning} />
          </TouchableOpacity>
        </View>
      )}

      <ScrollView 
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={statsLoading && !showFallback}
            onRefresh={() => {
              setShowFallback(false);
              try {
                refetchStats();
              } catch (error) {
                logger.error('Error refetching stats:', error);
              }
            }}
            colors={[theme.colors.primary]}
          />
        }
      >
        {/* Header */}
        <View style={DashboardScreenStyles.header}>
          <View style={DashboardScreenStyles.headerContent}>
            <View>
              <Text style={[DashboardScreenStyles.greeting, { color: theme.colors.textSecondary }]}>
                {getGreeting()}
              </Text>
              <Text style={[DashboardScreenStyles.userName, { color: theme.colors.textPrimary }]}>
                {getUserDisplayName(user)}
              </Text>
            </View>
            <TouchableOpacity
              style={[DashboardScreenStyles.profileButton, { backgroundColor: theme.colors.primary }]}
              onPress={() => logger.debug('Navigate to Profile')}
            >
              <MaterialCommunityIcons name="account" size={18} color={theme.colors.onPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Cards */}
        <View style={DashboardScreenStyles.statsContainer}>
          {stats.map((stat, index) => (
            <View key={index} style={[DashboardScreenStyles.statCard, { backgroundColor: stat.bgColor }]}>
              <View style={[DashboardScreenStyles.activityIcon, { backgroundColor: stat.color + '20' }]}>
                {stat.iconType === 'community' ? (
                  <MaterialCommunityIcons name={stat.icon} size={20} color={stat.color} />
                ) : (
                  <MaterialIcons name={stat.icon} size={20} color={stat.color} />
                )}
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
            {quickActions.map((action, index) => (
              <TouchableOpacity
                key={index}
                style={DashboardScreenStyles.quickActionCard}
                onPress={action.action}
                activeOpacity={0.7}
              >
                <View style={[DashboardScreenStyles.quickActionIcon, { backgroundColor: action.color + '20' }]}>
                  {action.iconType === 'community' ? (
                    <MaterialCommunityIcons name={action.icon} size={20} color={action.color} />
                  ) : (
                    <MaterialIcons name={action.icon} size={20} color={action.color} />
                  )}
                </View>
                <Text style={[DashboardScreenStyles.quickActionLabel, { color: theme.colors.textPrimary }]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>


        {/* View All Activity Section */}
        <View style={DashboardScreenStyles.recentActivityContainer}>
          <View style={DashboardScreenStyles.sectionHeader}>
            <Text style={[DashboardScreenStyles.recentActivityTitle, { color: theme.colors.textPrimary }]}>
              Recent Activity
            </Text>
            <TouchableOpacity
              style={DashboardScreenStyles.viewAllButton}
              onPress={() => {
                // Navigate to RecentActivityScreen
                navigation.navigate('RecentActivity' as never);
              }}
            >
              <Text style={[DashboardScreenStyles.viewAllText, { color: theme.colors.primary }]}>
                View All
              </Text>
              <MaterialIcons name="arrow-forward-ios" size={14} color={theme.colors.primary} />
            </TouchableOpacity>
          </View>
          
          {showFallback ? (
            <View style={DashboardScreenStyles.activityItem}>
              <View style={[DashboardScreenStyles.activityIcon, { backgroundColor: theme.colors.warning + '20' }]}>
                <MaterialCommunityIcons 
                  name="clock-outline" 
                  size={20} 
                  color={theme.colors.warning} 
                />
              </View>
              <View style={DashboardScreenStyles.activityContent}>
                <Text style={[DashboardScreenStyles.activityTitle, { color: theme.colors.textSecondary }]}>
                  Loading recent activity...
                </Text>
                <Text style={[DashboardScreenStyles.activityTime, { color: theme.colors.textSecondary }]}>
                  Please wait or pull to refresh
                </Text>
              </View>
            </View>
          ) : recentActivity.length > 0 ? (
            recentActivity.slice(0, 3).map((item) => (
              <View key={item.id} style={DashboardScreenStyles.activityItem}>
                <View style={[DashboardScreenStyles.activityIcon, { backgroundColor: (item.type === 'donation' ? '#4CAF50' : '#2196F3') + '20' }]}>
                  <MaterialCommunityIcons 
                    name={item.type === 'donation' ? 'gift' : 'check-circle'} 
                    size={18} 
                    color={item.type === 'donation' ? '#4CAF50' : '#2196F3'} 
                  />
                </View>
                <View style={DashboardScreenStyles.activityContent}>
                  <Text style={[DashboardScreenStyles.activityTitle, { color: theme.colors.textPrimary }]}>
                    {item.title}
                  </Text>
                  <Text style={[DashboardScreenStyles.activityTime, { color: theme.colors.textSecondary }]}>
                    {new Date(item.date).toLocaleDateString()}
                  </Text>
                </View>
                <View style={[DashboardScreenStyles.activityStatus, { backgroundColor: (item.type === 'donation' ? '#4CAF50' : '#2196F3') + '20' }]}>
                  <Text style={{ color: item.type === 'donation' ? '#4CAF50' : '#2196F3', fontSize: 9, fontWeight: '500' }}>
                    {item.type}
                  </Text>
                </View>
              </View>
            ))
          ) : (
            <View style={DashboardScreenStyles.activityItem}>
              <View style={[DashboardScreenStyles.activityIcon, { backgroundColor: theme.colors.textSecondary + '20' }]}>
                <MaterialCommunityIcons 
                  name="history" 
                  size={20} 
                  color={theme.colors.textSecondary} 
                />
              </View>
              <View style={DashboardScreenStyles.activityContent}>
                <Text style={[DashboardScreenStyles.activityTitle, { color: theme.colors.textSecondary, textAlign: 'center' }]}>
                  No recent activity
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default DashboardScreen;
