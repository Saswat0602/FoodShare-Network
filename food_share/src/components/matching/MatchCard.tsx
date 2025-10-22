import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Match } from '../../types/matching';

interface MatchCardProps {
  match: Match & {
    isLiked?: boolean;
    isSaved?: boolean;
  };
  onLike: () => void;
  onUnlike: () => void;
  onSave: () => void;
  onUnsave: () => void;
  onClaim: () => void;
}

const MatchCard: React.FC<MatchCardProps> = ({
  match,
  onLike,
  onUnlike,
  onSave,
  onUnsave,
  onClaim
}) => {
  const { theme } = useTheme();

  const getUrgencyColor = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'critical': return '#F44336';
      case 'high': return '#FF9800';
      case 'medium': return '#FFC107';
      case 'low': return '#4CAF50';
      default: return theme.colors.primary;
    }
  };

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return '#4CAF50';
      case 'good': return '#8BC34A';
      case 'fair': return '#FF9800';
      case 'poor': return '#F44336';
      default: return theme.colors.primary;
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface }]}>
      {/* Header with Score and Quality */}
      <View style={styles.header}>
        <View style={styles.scoreContainer}>
          <Text style={[styles.scoreText, { color: theme.colors.primary }]}>
            {match.relevanceScore.score}%
          </Text>
          <Text style={[styles.scoreLabel, { color: theme.colors.textSecondary }]}>
            Match
          </Text>
        </View>
        <View style={[styles.qualityBadge, { backgroundColor: getQualityColor(match.matchQuality) }]}>
          <Text style={styles.qualityText}>{match.matchQuality}</Text>
        </View>
      </View>

      {/* Food Placeholder */}
      <View style={[styles.placeholderImage, { backgroundColor: theme.colors.input }]}>
        <MaterialCommunityIcons name="food" size={40} color={theme.colors.textSecondary} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: theme.colors.textPrimary }]} numberOfLines={2}>
            {match.donation.title}
          </Text>
          <View style={[styles.urgencyBadge, { backgroundColor: getUrgencyColor(match.donation.urgency) + '20' }]}>
            <Text style={[styles.urgencyText, { color: getUrgencyColor(match.donation.urgency) }]}>
              {match.donation.urgency}
            </Text>
          </View>
        </View>

        <Text style={[styles.description, { color: theme.colors.textSecondary }]} numberOfLines={2}>
          {match.donation.description}
        </Text>

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="tag" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {match.donation.category}
            </Text>
          </View>
          <View style={styles.detailItem}>
            <MaterialCommunityIcons name="map-marker" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.detailText, { color: theme.colors.textSecondary }]}>
              {match.distance.toFixed(1)} km
            </Text>
          </View>
        </View>

        <View style={styles.donorRow}>
          <View style={styles.donorInfo}>
            <Text style={[styles.donorName, { color: theme.colors.textPrimary }]}>
              {match.donor.profile.firstName} {match.donor.profile.lastName}
            </Text>
            <View style={styles.ratingContainer}>
              <MaterialCommunityIcons name="star" size={14} color="#FFC107" />
              <Text style={[styles.ratingText, { color: theme.colors.textSecondary }]}>
                {match.donor.profile.averageRating.toFixed(1)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.input }]}
          onPress={match.isLiked ? onUnlike : onLike}
        >
          <MaterialCommunityIcons
            name={match.isLiked ? "heart" : "heart-outline"}
            size={20}
            color={match.isLiked ? "#F44336" : theme.colors.textSecondary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.colors.input }]}
          onPress={match.isSaved ? onUnsave : onSave}
        >
          <MaterialCommunityIcons
            name={match.isSaved ? "bookmark" : "bookmark-outline"}
            size={20}
            color={match.isSaved ? theme.colors.primary : theme.colors.textSecondary}
          />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.claimButton, { backgroundColor: theme.colors.primary }]}
          onPress={onClaim}
        >
          <MaterialCommunityIcons name="handshake" size={20} color="#fff" />
          <Text style={styles.claimButtonText}>Claim</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  scoreContainer: {
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  scoreLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  qualityBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  qualityText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  placeholderImage: {
    width: '100%',
    height: 120,
    borderRadius: 12,
    marginBottom: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 8,
  },
  urgencyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  urgencyText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  description: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  detailText: {
    fontSize: 12,
    marginLeft: 4,
  },
  donorRow: {
    marginBottom: 16,
  },
  donorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  donorName: {
    fontSize: 14,
    fontWeight: '600',
    marginRight: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  claimButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  claimButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default MatchCard;