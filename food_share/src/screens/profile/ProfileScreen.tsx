import React, { useEffect } from 'react';
import { View, TouchableOpacity, Text, Alert, ScrollView, Image, ActivityIndicator } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useProfile } from '../../hooks/useProfile';
import { useRealTimeData } from '../../hooks/useRealTimeData';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../../redux/slices/authSlice';
import { AppDispatch } from '../../redux/store';
import Header from '../../components/common/Header';
import ProfileHeader from '../../components/profile/ProfileHeader';
import ProfileStats from '../../components/profile/ProfileStats';
import ProfileInfoSection from '../../components/profile/ProfileInfoSection';
import AchievementsBadges from '../../components/gamification/AchievementsBadges';
import AnalyticsDashboard from '../../components/analytics/AnalyticsDashboard';
import styles from './ProfileScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import ProfileEditModal from '../../components/profile/ProfileEditModal';

const ProfileScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const dispatch = useDispatch<AppDispatch>();
  const { user, loading: profileLoading, error: profileError, fetchAnalytics } = useProfile();
  const { 
    analytics, 
    achievements, 
    badges, 
    streaks,
    loading: realTimeLoading, 
    error: realTimeError,
    refreshData 
  } = useRealTimeData();
  const [editModalVisible, setEditModalVisible] = React.useState(false);
  const [showAnalytics, setShowAnalytics] = React.useState(false);

  // Load analytics on mount
  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Show loading state
  if (profileLoading || realTimeLoading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
          Loading profile...
        </Text>
      </View>
    );
  }

  // Show error state
  if (profileError || realTimeError) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <MaterialIcons name="error" size={64} color={theme.colors.error} />
        <Text style={[styles.errorText, { color: theme.colors.error }]}>
          {profileError || realTimeError}
        </Text>
        <TouchableOpacity
          style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
          onPress={() => {
            fetchAnalytics();
            refreshData();
          }}
        >
          <Text style={[styles.retryButtonText, { color: theme.colors.onPrimary }]}>
            Retry
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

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

  const handleLogout = () => {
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
          onPress: () => {
            dispatch(logoutUser());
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
  const displayBadges = badges.length > 0 ? badges.slice(0, 4) : [
    { icon: 'trophy', label: 'Top Contributor', color: '#FFD700' },
    { icon: 'shield-checkmark', label: 'Verified Member', color: '#4CAF50' },
    { icon: 'heart', label: 'Community Hero', color: '#E91E63' },
    { icon: 'star', label: 'Excellence Award', color: '#FF9800' },
  ];

  // Recent activity with better formatting
  const recentActivity = [
    {
      icon: 'gift-outline',
      label: 'Donated 15 meals to local shelter',
      date: '2 hours ago',
      status: 'completed'
    },
    {
      icon: 'car-outline',
      label: 'Food pickup completed successfully',
      date: 'Yesterday',
      status: 'completed'
    },
    {
      icon: 'people-outline',
      label: 'Joined community event',
      date: '3 days ago',
      status: 'active'
    },
  ];

  // Quick action items
  const quickActions = [
    { icon: 'create-outline', label: 'Edit Profile', action: () => setEditModalVisible(true), color: theme.colors.primary },
    { icon: 'gift-outline', label: 'My Donations', action: () => navigation.navigate('MyDonations'), color: '#10b981' },
    { icon: 'handshake-outline', label: 'My Claims', action: () => navigation.navigate('MyClaims'), color: '#f59e0b' },
    { icon: 'analytics-outline', label: 'Analytics', action: () => setShowAnalytics(!showAnalytics), color: '#6366f1' },
    { icon: 'trophy-outline', label: 'Achievements', action: () => navigation.navigate('Achievements'), color: '#FFD700' },
    { icon: 'settings-outline', label: 'Settings', action: () => navigation.navigate('Settings'), color: '#8b5cf6' },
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
          console.log('Profile update data:', data);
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
            onPress={() => navigation.navigate('Settings')}
          >
            <Ionicons name="ellipsis-horizontal" size={24} color="#fff" />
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
          <Text style={styles.userRole}>{user.organizationName || 'Organization'}</Text>
          <View style={styles.verificationBadge}>
            <Ionicons name="shield-checkmark" size={16} color="#4CAF50" />
            <Text style={styles.verificationText}>Verified Member</Text>
          </View>
          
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
            colors={['#FFD700', '#FFA000']}
            style={styles.statGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="star" size={24} color="#fff" />
          </LinearGradient>
          <Text style={styles.statValue}>{user.rating?.toFixed(1) || '4.8'}</Text>
          <Text style={styles.statLabel}>Rating</Text>
        </View>
        <View style={styles.statCard}>
          <LinearGradient
            colors={['#3b82f6', '#1d4ed8']}
            style={styles.statGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="chatbubble-ellipses" size={24} color="#fff" />
          </LinearGradient>
          <Text style={styles.statValue}>{user.reviewCount || '127'}</Text>
          <Text style={styles.statLabel}>Reviews</Text>
        </View>
        <View style={styles.statCard}>
          <LinearGradient
            colors={['#10b981', '#059669']}
            style={styles.statGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Ionicons name="calendar" size={24} color="#fff" />
          </LinearGradient>
          <Text style={styles.statValue}>
            {user.createdAt ? new Date(user.createdAt).getFullYear() : '2024'}
          </Text>
          <Text style={styles.statLabel}>Joined</Text>
        </View>
      </View>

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
                <Ionicons name={action.icon} size={20} color={action.color} />
              </View>
              <Text style={styles.actionLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Analytics Dashboard */}
      {showAnalytics && (
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Ionicons name="analytics-outline" size={20} color={theme.colors.primary} />
            <Text style={styles.sectionTitle}>Analytics Dashboard</Text>
            <TouchableOpacity onPress={() => setShowAnalytics(false)}>
              <Ionicons name="close" size={20} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <AnalyticsDashboard analytics={analytics} />
        </View>
      )}

      {/* Contact Information */}
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Ionicons name="person-circle-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Contact Information</Text>
        </View>
        <View style={styles.infoList}>
          <View style={styles.infoItem}>
            <Ionicons name="call-outline" size={18} color="#6b7280" />
            <Text style={styles.infoText}>{user.phone || '+1 (555) 123-4567'}</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="mail-outline" size={18} color="#6b7280" />
            <Text style={styles.infoText}>{user.email || 'user@example.com'}</Text>
          </View>
          <View style={styles.infoItem}>
            <Ionicons name="location-outline" size={18} color="#6b7280" />
            <Text style={styles.infoText}>
              {user.address?.street && user.address?.city
                ? `${user.address.street}, ${user.address.city}`
                : 'Location not provided'
              }
            </Text>
          </View>
        </View>
      </View>

      {/* Achievements & Badges */}
      <View style={styles.card}>
        <AchievementsBadges 
          achievements={achievements}
          badges={badges}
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
          <Ionicons name="pulse-outline" size={20} color={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Recent Activity</Text>
        </View>
        <View style={styles.activityList}>
          {recentActivity.map((item, index) => (
            <View key={index} style={styles.activityItem}>
              <View style={[styles.activityIcon, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                <Ionicons name={item.icon} size={18} color={getStatusColor(item.status)} />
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
            <Ionicons name="document-text-outline" size={20} color={theme.colors.primary} />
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
        <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>

      {/* Bottom Spacing */}
      <View style={styles.bottomSpacing} />
    </ScrollView>
  );
};

export default ProfileScreen;
