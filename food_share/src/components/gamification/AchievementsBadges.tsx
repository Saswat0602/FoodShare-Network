import React from 'react';

import { logger } from '../../utils/logger';
import { View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Icon from 'react-native-vector-icons/FontAwesome';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AchievementsBadgesProps } from '../../types';

const { width } = Dimensions.get('window');

const AchievementsBadges: React.FC<AchievementsBadgesProps> = ({
  achievements,
  badges,
  onAchievementPress,
  onBadgePress
}) => {
  const { theme } = useTheme();
  
  logger.debug('🎖️ AchievementsBadges - Badges received:', badges);

  const getAchievementIcon = (type: string) => {
    switch (type) {
      case 'DONATION_MILESTONE': return 'gift';
      case 'CLAIM_MILESTONE': return 'check-circle';
      case 'STREAK_MILESTONE': return 'fire';
      case 'COMMUNITY_CONTRIBUTION': return 'users';
      case 'VOLUNTEER_HOURS': return 'heart';
      case 'IMPACT_SCORE': return 'star';
      case 'VERIFICATION_BADGE': return 'shield';
      case 'SPECIAL_RECOGNITION': return 'trophy';
      default: return 'star';
    }
  };

  const getBadgeIcon = (type: string) => {
    switch (type) {
      case 'FIRST_DONATION': return 'gift';
      case 'DONATION_MASTER': return 'crown';
      case 'CLAIM_CHAMPION': return 'check-circle';
      case 'VOLUNTEER_HERO': return 'heart';
      case 'COMMUNITY_LEADER': return 'users';
      case 'IMPACT_MAKER': return 'star';
      case 'VERIFIED_MEMBER': return 'shield';
      case 'TRUSTED_PARTNER': return 'handshake-o';
      case 'STREAK_KEEPER': return 'fire';
      case 'CARBON_SAVIOR': return 'leaf';
      default: return 'star';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <View style={styles.container}>
      {/* Achievements Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="trophy" size={20} color={theme.colors.primary} />
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Achievements ({achievements.length})
          </Text>
        </View>
        
        {achievements.length > 0 ? (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {achievements.map((achievement) => (
              <TouchableOpacity
                key={achievement.id}
                style={[styles.achievementCard, { backgroundColor: theme.colors.surface }]}
                onPress={() => onAchievementPress?.(achievement)}
                activeOpacity={0.7}
              >
                <View style={[styles.achievementIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                  <Icon 
                    name={getAchievementIcon(achievement.type)} 
                    size={24} 
                    color={theme.colors.primary} 
                  />
                </View>
                <Text style={[styles.achievementTitle, { color: theme.colors.textPrimary }]}>
                  {achievement.title}
                </Text>
                <Text style={[styles.achievementDescription, { color: theme.colors.textSecondary }]}>
                  {achievement.description}
                </Text>
                <View style={styles.achievementMeta}>
                  <View style={[styles.pointsBadge, { backgroundColor: theme.colors.primary + '15' }]}>
                    <Text style={[styles.pointsText, { color: theme.colors.primary }]}>
                      +{achievement.points} pts
                    </Text>
                  </View>
                  <Text style={[styles.achievementDate, { color: theme.colors.textSecondary }]}>
                    {formatDate(achievement.unlockedAt)}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyState}>
            <Icon name="trophy" size={40} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No achievements yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
              Start donating and claiming to earn achievements!
            </Text>
          </View>
        )}
      </View>

      {/* Badges Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Icon name="medal" size={20} color={theme.colors.primary} />
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Badges ({badges.length})
          </Text>
        </View>
        
        {badges.length > 0 ? (
          <View style={styles.badgesGrid}>
            {badges.map((badge, index) => (
              <TouchableOpacity
                key={badge.id || index}
                style={[styles.badgeCard, { backgroundColor: theme.colors.surface }]}
                onPress={() => onBadgePress?.(badge)}
                activeOpacity={0.7}
              >
                <View style={[styles.badgeIcon, { backgroundColor: badge.color + '20' }]}>
                  {badge.iconType === 'community' ? (
                    <MaterialCommunityIcons 
                      name={badge.icon} 
                      size={28} 
                      color={badge.color} 
                    />
                  ) : (
                    <Icon 
                      name={badge.icon || getBadgeIcon(badge.type || 'default')} 
                      size={28} 
                      color={badge.color} 
                    />
                  )}
                </View>
                <Text style={[styles.badgeTitle, { color: theme.colors.textPrimary }]}>
                  {badge.title || badge.label}
                </Text>
                <Text style={[styles.badgeDescription, { color: theme.colors.textSecondary }]}>
                  {badge.description || 'Achievement unlocked!'}
                </Text>
                {badge.earnedAt && (
                  <Text style={[styles.badgeDate, { color: theme.colors.textSecondary }]}>
                    {formatDate(badge.earnedAt)}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Icon name="medal" size={40} color={theme.colors.textSecondary} />
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No badges yet
            </Text>
            <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>
              Complete milestones to earn badges!
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  scrollContent: {
    paddingHorizontal: 20,
  },
  achievementCard: {
    width: 200,
    marginRight: 16,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    marginBottom: 12,
    lineHeight: 16,
  },
  achievementMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pointsBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pointsText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  achievementDate: {
    fontSize: 10,
  },
  badgesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  badgeCard: {
    width: '48%',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 12,
  },
  badgeIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  badgeTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  badgeDescription: {
    fontSize: 11,
    textAlign: 'center',
    marginBottom: 8,
    lineHeight: 14,
  },
  badgeDate: {
    fontSize: 10,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
});

export default AchievementsBadges; 