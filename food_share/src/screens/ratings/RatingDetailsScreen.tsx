import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useRatings } from '../../hooks/useRatings';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Rating, RatingType } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ActionButton from '../../components/common/ActionButton';

const RatingDetailsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { deleteRating, flagRating } = useRatings();
  
  // Safe route params extraction
  const getRatingId = (): string => {
    const params = route.params;
    if (!params || typeof params !== 'object' || !('ratingId' in params)) {
      console.warn('RatingDetailsScreen: Invalid route params', params);
      navigation.goBack();
      return '';
    }
    return (params as any).ratingId || '';
  };
  
  const ratingId = getRatingId();
  const [rating, setRating] = useState<Rating | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRatingDetails();
  }, [ratingId]);

  const loadRatingDetails = async () => {
    try {
      // For now, we'll use mock data since getRatingById is not exposed
      // In a real implementation, this would call the service directly
      const mockRating: Rating = {
        id: ratingId,
        fromUserId: 'user-1',
        fromUser: {
          id: 'user-1',
          email: 'user@example.com',
          role: 'donor',
          isVerified: true,
          profile: {
            id: 'profile-1',
            userId: 'user-1',
            firstName: 'John',
            lastName: 'Doe',
            displayName: 'John Doe',
            avatar: undefined,
            bio: 'Active donor',
            organizationName: undefined,
            serviceRadius: 10,
            canReceiveDonations: true,
            canMakeDonations: true,
            canVolunteer: false,
            totalDonations: 5,
            totalClaims: 0,
            totalVolunteerHours: 0,
            impactScore: 75,
            averageRating: 4.5,
            totalRatings: 10,
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01',
        },
        toUserId: 'user-2',
        toUser: {
          id: 'user-2',
          email: 'charity@example.com',
          role: 'charity',
          isVerified: true,
          profile: {
            id: 'profile-2',
            userId: 'user-2',
            firstName: 'Community',
            lastName: 'Food Bank',
            displayName: 'Community Food Bank',
            avatar: undefined,
            bio: 'Local food bank',
            organizationName: 'Community Food Bank',
            serviceRadius: 15,
            canReceiveDonations: true,
            canMakeDonations: false,
            canVolunteer: true,
            totalDonations: 0,
            totalClaims: 20,
            totalVolunteerHours: 50,
            impactScore: 90,
            averageRating: 4.8,
            totalRatings: 25,
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01',
        },
        donationId: 'donation-1',
        donation: {
          id: 'donation-1',
          donorId: 'user-1',
          donor: {} as any,
          title: 'Fresh Vegetables',
          description: 'Fresh organic vegetables',
          category: 'vegetables',
          quantity: 10,
          unit: 'lbs',
          expiryDate: '2024-01-15',
          allergens: [],
          photos: [],
          pickupAddress: {} as any,
          availableTimeSlots: [],
          status: 'delivered',
          createdAt: '2024-01-10',
          updatedAt: '2024-01-10',
        },
        claimId: undefined,
        claim: undefined,
        type: 'OVERALL_EXPERIENCE',
        score: 5,
        review: 'Excellent service! The food was fresh and the pickup was very smooth.',
        criteria: {
          punctuality: 5,
          quality: 5,
          communication: 4,
          professionalism: 5,
          helpfulness: 5,
        },
        isPublic: true,
        isFlagged: false,
        moderatedBy: undefined,
        moderatedAt: undefined,
        createdAt: '2024-01-12T10:00:00Z',
        updatedAt: '2024-01-12T10:00:00Z',
      };
      setRating(mockRating);
    } catch (error) {
      Alert.alert('Error', 'Failed to load rating details');
    } finally {
      setLoading(false);
    }
  };

  const getRatingTypeColor = (type: RatingType) => {
    switch (type) {
      case 'DONATION_QUALITY':
        return '#4CAF50';
      case 'PICKUP_SERVICE':
        return '#2196F3';
      case 'OVERALL_EXPERIENCE':
        return '#FF9800';
      case 'VOLUNTEER_PERFORMANCE':
        return '#9C27B0';
      default:
        return theme.colors.textSecondary;
    }
  };

  const getRatingTypeIcon = (type: RatingType) => {
    switch (type) {
      case 'DONATION_QUALITY':
        return 'food-apple';
      case 'PICKUP_SERVICE':
        return 'truck-delivery';
      case 'OVERALL_EXPERIENCE':
        return 'star';
      case 'VOLUNTEER_PERFORMANCE':
        return 'account-check';
      default:
        return 'star';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderStars = (score: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Icon
          key={i}
          name={i <= score ? 'star' : 'star-outline'}
          size={20}
          color={i <= score ? '#FFD700' : theme.colors.textSecondary}
        />
      );
    }
    return stars;
  };

  const handleDeleteRating = async () => {
    Alert.alert(
      'Delete Rating',
      'Are you sure you want to delete this rating? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const success = await deleteRating(ratingId);
              if (success) {
                Alert.alert('Success', 'Rating deleted successfully', [
                  { text: 'OK', onPress: () => navigation.goBack() }
                ]);
              }
            } catch (error) {
              Alert.alert('Error', 'Failed to delete rating');
            }
          }
        }
      ]
    );
  };

  const handleFlagRating = async () => {
    Alert.prompt(
      'Flag Rating',
      'Please provide a reason for flagging this rating:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Flag',
          onPress: async (reason: string | undefined) => {
            if (reason) {
              try {
                const flaggedRating = await flagRating(ratingId, reason);
                if (flaggedRating) {
                  setRating(flaggedRating);
                  Alert.alert('Success', 'Rating flagged successfully');
                }
              } catch (error) {
                Alert.alert('Error', 'Failed to flag rating');
              }
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.textPrimary }]}>
            Loading rating details...
          </Text>
        </View>
      </View>
    );
  }

  if (!rating) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={64} color={theme.colors.error} />
          <Text style={[styles.errorTitle, { color: theme.colors.textPrimary }]}>
            Rating Not Found
          </Text>
          <Text style={[styles.errorSubtitle, { color: theme.colors.textSecondary }]}>
            The rating you're looking for doesn't exist or has been removed.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Icon name="arrow-left" size={24} color={theme.colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Rating Details
          </Text>
          <View style={styles.headerSpacer} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Rating Type Badge */}
        <View style={[styles.typeBadge, { backgroundColor: getRatingTypeColor(rating.type) + '20' }]}>
          <Icon 
            name={getRatingTypeIcon(rating.type)} 
            size={20} 
            color={getRatingTypeColor(rating.type)} 
          />
          <Text style={[styles.typeText, { color: getRatingTypeColor(rating.type) }]}>
            {rating.type.replace('_', ' ')}
          </Text>
        </View>

        {/* Rating Score */}
        <View style={[styles.scoreSection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.scoreTitle, { color: theme.colors.textPrimary }]}>
            Overall Rating
          </Text>
          <View style={styles.starsContainer}>
            {renderStars(rating.score)}
          </View>
          <Text style={[styles.scoreText, { color: theme.colors.textSecondary }]}>
            {rating.score} out of 5 stars
          </Text>
        </View>

        {/* Review */}
        {rating.review && (
          <View style={[styles.reviewSection, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Review
            </Text>
            <Text style={[styles.reviewText, { color: theme.colors.textSecondary }]}>
              "{rating.review}"
            </Text>
          </View>
        )}

        {/* Detailed Criteria */}
        {rating.criteria && Object.keys(rating.criteria).length > 0 && (
          <View style={[styles.criteriaSection, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Detailed Criteria
            </Text>
            {Object.entries(rating.criteria).map(([key, score]) => (
              <View key={key} style={styles.criteriaRow}>
                <Text style={[styles.criteriaLabel, { color: theme.colors.textPrimary }]}>
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </Text>
                <View style={styles.criteriaStars}>
                  {renderStars(score)}
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Related Information */}
        <View style={[styles.infoSection, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Related Information
          </Text>
          
          {rating.donation && (
            <View style={styles.infoRow}>
              <Icon name="package-variant" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Donation: {rating.donation.title}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Icon name="account" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
              From: {rating.fromUser.profile?.displayName || `${rating.fromUser.profile?.firstName} ${rating.fromUser.profile?.lastName}`}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Icon name="account-check" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
              To: {rating.toUser.profile?.displayName || `${rating.toUser.profile?.firstName} ${rating.toUser.profile?.lastName}`}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Icon name="calendar" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
              {formatDate(rating.createdAt)}
            </Text>
          </View>
        </View>

        {/* Actions */}
        <View style={styles.actionsContainer}>
          {!rating.isFlagged && (
            <ActionButton
              title="Flag Rating"
              onPress={handleFlagRating}
              icon="flag"
              variant="secondary"
            />
          )}
          <ActionButton
            title="Delete Rating"
            onPress={handleDeleteRating}
            icon="delete"
            variant="secondary"
          />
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
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 20,
  },
  typeText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  scoreSection: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  scoreTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  scoreText: {
    fontSize: 16,
    fontWeight: '600',
  },
  reviewSection: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  reviewText: {
    fontSize: 16,
    fontStyle: 'italic',
    lineHeight: 24,
  },
  criteriaSection: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  criteriaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  criteriaLabel: {
    fontSize: 14,
    flex: 1,
  },
  criteriaStars: {
    flexDirection: 'row',
  },
  infoSection: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 12,
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
    gap: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  errorSubtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
});

export default RatingDetailsScreen; 