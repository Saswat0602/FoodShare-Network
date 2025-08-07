import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  RefreshControl
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useRealTimeData } from '../../hooks/useRealTimeData';
import AchievementsBadges from '../../components/gamification/AchievementsBadges';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';

const AchievementsScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { 
    achievements, 
    badges, 
    streaks,
    loading, 
    error, 
    refreshData 
  } = useRealTimeData();

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor={theme.colors.background} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="chevron-back" size={24} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Achievements & Badges
          </Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={refreshData}
            disabled={loading}
          >
            <Icon name="refresh" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Error Display */}
      {error && (
        <View style={[styles.errorContainer, { backgroundColor: theme.colors.error + '10' }]}>
          <Icon name="exclamation-triangle" size={16} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.error }]}>
            {error}
          </Text>
        </View>
      )}

      {/* Stats Overview */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Icon name="trophy" size={24} color="#FFD700" />
          <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
            {achievements.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Achievements
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Icon name="medal" size={24} color="#4CAF50" />
          <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
            {badges.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Badges
          </Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
          <Icon name="fire" size={24} color="#FF5722" />
          <Text style={[styles.statValue, { color: theme.colors.textPrimary }]}>
            {streaks.length}
          </Text>
          <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>
            Active Streaks
          </Text>
        </View>
      </View>

      {/* Main Content */}
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refreshData}
            colors={[theme.colors.primary]}
            tintColor={theme.colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Achievements & Badges Component */}
        <AchievementsBadges 
          achievements={achievements}
          badges={badges}
          onAchievementPress={(achievement) => {
            // Show detailed achievement info
            console.log('Achievement pressed:', achievement);
          }}
          onBadgePress={(badge) => {
            // Show detailed badge info
            console.log('Badge pressed:', badge);
          }}
        />

        {/* Streaks Section */}
        {streaks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Icon name="fire" size={20} color={theme.colors.primary} />
              <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
                Active Streaks
              </Text>
            </View>
            
            <View style={styles.streaksContainer}>
              {streaks.map((streak) => (
                <View key={streak.id} style={[styles.streakCard, { backgroundColor: theme.colors.surface }]}>
                  <View style={styles.streakHeader}>
                    <Icon name="fire" size={24} color="#FF5722" />
                    <Text style={[styles.streakType, { color: theme.colors.textPrimary }]}>
                      {streak.type.charAt(0).toUpperCase() + streak.type.slice(1)} Streak
                    </Text>
                  </View>
                  
                  <View style={styles.streakStats}>
                    <View style={styles.streakStat}>
                      <Text style={[styles.streakValue, { color: theme.colors.textPrimary }]}>
                        {streak.currentStreak}
                      </Text>
                      <Text style={[styles.streakLabel, { color: theme.colors.textSecondary }]}>
                        Current
                      </Text>
                    </View>
                    <View style={styles.streakStat}>
                      <Text style={[styles.streakValue, { color: theme.colors.textPrimary }]}>
                        {streak.longestStreak}
                      </Text>
                      <Text style={[styles.streakLabel, { color: theme.colors.textSecondary }]}>
                        Longest
                      </Text>
                    </View>
                    <View style={styles.streakStat}>
                      <Text style={[styles.streakDate, { color: theme.colors.textSecondary }]}>
                        Started: {formatDate(streak.startDate)}
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Progress Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="chart-line" size={20} color={theme.colors.primary} />
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Progress Overview
            </Text>
          </View>
          
          <View style={[styles.progressCard, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.progressTitle, { color: theme.colors.textPrimary }]}>
              Keep up the great work!
            </Text>
            <Text style={[styles.progressDescription, { color: theme.colors.textSecondary }]}>
              Continue donating, claiming, and volunteering to unlock more achievements and earn badges.
            </Text>
            
            <View style={styles.progressTips}>
              <View style={styles.tipItem}>
                <Icon name="gift" size={16} color="#4CAF50" />
                <Text style={[styles.tipText, { color: theme.colors.textSecondary }]}>
                  Make regular donations to maintain streaks
                </Text>
              </View>
              <View style={styles.tipItem}>
                <Icon name="check-circle" size={16} color="#2196F3" />
                <Text style={[styles.tipText, { color: theme.colors.textSecondary }]}>
                  Claim food items to help those in need
                </Text>
              </View>
              <View style={styles.tipItem}>
                <Icon name="heart" size={16} color="#FF9800" />
                <Text style={[styles.tipText, { color: theme.colors.textSecondary }]}>
                  Volunteer for pickups to earn special badges
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  refreshButton: {
    padding: 8,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 8,
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  streaksContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  streakCard: {
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  streakHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  streakType: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  streakStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  streakStat: {
    alignItems: 'center',
  },
  streakValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  streakLabel: {
    fontSize: 12,
  },
  streakDate: {
    fontSize: 10,
    textAlign: 'center',
  },
  progressCard: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  progressDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  progressTips: {
    gap: 8,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tipText: {
    fontSize: 13,
    flex: 1,
  },
});

export default AchievementsScreen; 