import React, { useState, useEffect } from 'react';

import { logger } from '../../utils/logger';
import {  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../contexts/ThemeContext';
import { useUserStats } from '../../hooks/useUserStats';
import { useAuth } from '../../hooks/useAuth';
import { RootState } from '../../redux/store';
import { AppDispatch } from '../../redux/store';
import Header from '../../components/common/Header';
import ProfileHeader from '../../components/profile/ProfileHeader';
import ProfileStats from '../../components/profile/ProfileStats';
import ProfileInfoSection from '../../components/profile/ProfileInfoSection';
import AchievementsBadges from '../../components/gamification/AchievementsBadges';
import GamificationSection from '../../components/gamification/GamificationSection';
import styles from './ProfileScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ProfileEditModal from '../../components/profile/ProfileEditModal';

const ProfileScreen: React.FC = () => {
  const { theme } = useTheme();
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { logout } = useAuth();
  const { user } = useSelector((state: RootState) => state.auth);
  const { 
    totalDonations, 
    totalClaims,
    recentActivity,
    isLoading: statsLoading, 
    error: statsError,
    refetch: refetchStats
  } = useUserStats();
  const [editModalVisible, setEditModalVisible] = useState(false);

  // Fetch data when component mounts - DISABLED to prevent infinite loop
  // useEffect(() => {
  //   if (user) {
  //     fetchAnalytics();
  //     fetchAchievements();
  //     fetchBadges();
  //   }
  // }, [user, fetchAnalytics, fetchAchievements, fetchBadges]);

  // Show profile content
  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <MaterialIcons name="person-off" size={64} color={theme.colors.textSecondary} />
        <Text style={[styles.errorText, { color: theme.colors.textSecondary }]}>
          No user data available
        </Text>
      </View>
    );
  }

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              // RootNavigator will automatically navigate to AuthNavigator when auth state changes
              logger.debug('✅ Logout completed - RootNavigator will handle navigation');
            } catch (error) {
              logger.error('Logout failed:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Profile completeness calculation
  const completeness = user ? Math.round(([
    user.profile?.firstName,
    user.profile?.lastName,
    user.email,
    user.phone,
    user.profile?.avatar,
    user.profile?.organizationName,
  ].filter(Boolean).length / 6) * 100) : 0;

  // Get user initials
  const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  };

  // Use real-time badges data
  const displayBadges = [
    { id: '1', icon: 'trophy', label: 'Top Contributor', title: 'Top Contributor', description: 'Outstanding donation performance', color: '#FFD700', iconType: 'community' },
    { id: '2', icon: 'shield-check', label: 'Verified Member', title: 'Verified Member', description: 'Account verified and trusted', color: '#4CAF50', iconType: 'community' },
    { id: '3', icon: 'heart', label: 'Community Hero', title: 'Community Hero', description: 'Helping the community grow', color: '#E91E63', iconType: 'community' },
    { id: '4', icon: 'star', label: 'Excellence Award', title: 'Excellence Award', description: 'Achieving excellence in service', color: '#FF9800', iconType: 'community' },
  ];

  // Use recent activity from API or show placeholder
  // @ts-ignore
  const displayRecentActivity = recentActivity.length > 0 ? recentActivity.map((item) => ({
    icon: item.type === 'donation' ? 'gift' : 'check-circle',
    label: item.title,
    date: new Date(item.date).toLocaleDateString(),
    status: 'completed'
  })) : [
    {
      icon: 'gift',
      label: 'No recent activity',
      date: 'Start donating or claiming!',
      status: 'pending'
    }
  ];

  // Quick action items
  const quickActions = [
    { icon: 'pencil', label: 'Edit Profile', action: () => setEditModalVisible(true), color: theme.colors.primary, iconType: 'community' },
    { icon: 'gift', label: 'My Donations', action: () => logger.debug('Navigate to Donations tab'), color: '#10b981', iconType: 'community' },
    { icon: 'handshake', label: 'My Claims', action: () => logger.debug('Navigate to Claims tab'), color: '#f59e0b', iconType: 'community' },
    { icon: 'chart-line', label: 'Analytics', action: () => (navigation as any).navigate('Analytics'), color: '#6366f1', iconType: 'community' },
    { icon: 'trophy', label: 'Achievements', action: () => logger.debug('Show achievements'), color: '#FFD700', iconType: 'community' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#10b981';
      case 'active': return '#3b82f6';
      default: return '#6b7280';
    }
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <ProfileEditModal
        visible={editModalVisible}
        onClose={() => setEditModalVisible(false)}
        user={user}
        onSave={data => {
          // TODO: Implement profile update
          logger.debug('Profile update data:', data);
          setEditModalVisible(false);
        }}
      />

      {/* Header with Gradient Background */}
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.primary + 'CC', theme.colors.primary + '88']}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <TouchableOpacity
            style={styles.moreButton}
            onPress={() => {
              // Navigate to settings page
              navigation.navigate('Settings' as never);
            }}
          >
            <Ionicons name="settings-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Profile Header Card */}
      <View style={styles.profileCard}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatarWrapper}>
            {user.profile?.avatar ? (
              <Image source={{ uri: user.profile.avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitials}>{getInitials(`${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() || 'User')}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.cameraButton}>
              <Ionicons name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName}>{`${user.profile?.firstName || ''} ${user.profile?.lastName || ''}`.trim() || 'User Name'}</Text>
          <Text style={styles.userRole}>{user.profile?.organizationName || 'Organization'}</Text>
          <View style={styles.verificationBadge}>
            <MaterialCommunityIcons name="shield-check" size={16} color="#4CAF50" />
            <Text style={styles.verificationText}>Verified Member</Text>
          </View>
          
          {/* Role Change Button */}
          <TouchableOpacity 
            style={[styles.roleChangeButton, { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary }]}
            onPress={() => navigation.navigate('RoleChange' as never)}
            activeOpacity={0.8}
          >
            <MaterialCommunityIcons name="account-switch" size={16} color={theme.colors.primary} />
            <Text style={[styles.roleChangeText, { color: theme.colors.primary }]}>
              Change Role
            </Text>
          </TouchableOpacity>
          
          {/* Profile Completeness Indicator - Moved below verified badge */}
          <View style={styles.completenessContainer}>
            <View style={styles.completenessProgress}>
              <View style={[styles.completenessFill, { width: `${completeness}%` }]} />
            </View>
            <Text style={styles.completenessText}>{completeness}% Complete</Text>
          </View>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <LinearGradient
            colors={['#4CAF50', '#2E7D32']}
            style={styles.statGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons name="gift" size={24} color="#fff" />
          </LinearGradient>
          <Text style={styles.statValue}>{statsLoading ? '...' : totalDonations}</Text>
          <Text style={styles.statLabel}>Donations</Text>
        </View>
        <View style={styles.statCard}>
          <LinearGradient
            colors={['#2196F3', '#1976D2']}
            style={styles.statGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons name="check-circle" size={24} color="#fff" />
          </LinearGradient>
          <Text style={styles.statValue}>{statsLoading ? '...' : totalClaims}</Text>
          <Text style={styles.statLabel}>Claims</Text>
        </View>
        <View style={styles.statCard}>
          <LinearGradient
            colors={['#FF9800', '#F57C00']}
            style={styles.statGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <MaterialCommunityIcons name="chart-line" size={24} color="#fff" />
          </LinearGradient>
          <Text style={styles.statValue}>{statsLoading ? '...' : recentActivity.length}</Text>
          <Text style={styles.statLabel}>Activities</Text>
        </View>
      </View>

      {/* Gamification Section */}
      {user && (
        <GamificationSection
          userId={user.id}
          onViewAllPress={() => {
            logger.debug('Navigate to Gamification Screen');
            // navigation.navigate('Gamification' as never);
          }}
          onAchievementPress={(achievement) => {
            logger.debug('Achievement pressed:', achievement);
            Alert.alert(
              achievement.title,
              `${achievement.description}\n\n+${achievement.points} points earned!`,
              [{ text: 'OK' }]
            );
          }}
          onBadgePress={(badge) => {
            logger.debug('Badge pressed:', badge);
            Alert.alert(
              badge.title,
              badge.description,
              [{ text: 'OK' }]
            );
          }}
        />
      )}

      {/* Quick Actions */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={styles.actionItem}
              onPress={action.action}
              activeOpacity={0.7}
            >
              <View style={[styles.actionIcon, { backgroundColor: action.color + '20' }]}>
                {action.iconType === 'community' ? (
                  <MaterialCommunityIcons name={action.icon} size={20} color={action.color} />
                ) : (
                  <Ionicons name={action.icon} size={20} color={action.color} />
                )}
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>


      {/* Contact Information */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Ionicons name="person-circle-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Contact Information</Text>
        </View>
        <View style={styles.infoList}>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="phone" size={18} color="#6b7280" />
            <Text style={styles.infoText}>{user.phone || '+1 (555) 123-4567'}</Text>
          </View>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="email" size={18} color="#6b7280" />
            <Text style={styles.infoText}>{user.email || 'user@example.com'}</Text>
          </View>
          <View style={styles.infoItem}>
            <MaterialCommunityIcons name="map-marker" size={18} color="#6b7280" />
            <Text style={styles.infoText}>
              Location not provided
            </Text>
          </View>
        </View>
      </View>

      {/* Achievements & Badges */}
      <View style={styles.card}>
                <AchievementsBadges
          achievements={[]}
          badges={displayBadges}
          onAchievementPress={(achievement) => {
            Alert.alert(
              achievement.title,
              achievement.description,
              [{ text: 'OK' }]
            );
          }}
          onBadgePress={(badge) => {
            Alert.alert(
              badge.title,
              badge.description,
              [{ text: 'OK' }]
            );
          }}
        />
      </View>

      {/* Recent Activity */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="clock-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Recent Activity</Text>
        </View>
        <View style={styles.activityList}>
                      {/* @ts-ignore */}
            {displayRecentActivity.map((item, index) => (
            <View key={index} style={styles.activityItem}>
              <View style={[styles.activityIcon, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                <MaterialCommunityIcons name={item.icon} size={18} color={getStatusColor(item.status)} />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityLabel}>{item.label}</Text>
                <Text style={styles.activityDate}>{item.date}</Text>
              </View>
              <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
            </View>
          ))}
        </View>
      </View>

      {/* About Section */}
      {user.bio && (
        <View style={styles.card}>
                  <View style={styles.sectionHeader}>
          <MaterialCommunityIcons name="text-box" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>About Me</Text>
        </View>
          <Text style={styles.aboutText}>{user.bio}</Text>
        </View>
      )}

      {/* Logout Button */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <MaterialCommunityIcons name="logout" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      {/* Bottom Spacing */}
      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

export default ProfileScreen;
