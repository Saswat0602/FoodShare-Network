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
import { CreateRatingDto, RatingType, RatingCriteria } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ActionButton from '../../components/common/ActionButton';
import FormInput from '../../components/common/FormInput';

const CreateRatingScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { createRating } = useRatings();
  
  const { toUserId, donationId, claimId, type } = route.params as {
    toUserId?: string;
    donationId?: string;
    claimId?: string;
    type?: RatingType;
  };

  const [formData, setFormData] = useState<CreateRatingDto>({
    toUserId: toUserId || '',
    donationId: donationId || undefined,
    claimId: claimId || undefined,
    type: type || 'OVERALL_EXPERIENCE',
    score: 5,
    review: '',
    criteria: {},
  });

  const [loading, setLoading] = useState(false);
  const [selectedScore, setSelectedScore] = useState(5);
  const [criteria, setCriteria] = useState<RatingCriteria>({
    punctuality: 5,
    quality: 5,
    communication: 5,
    professionalism: 5,
    helpfulness: 5,
  });

  const ratingTypes: { type: RatingType; label: string; icon: string; description: string }[] = [
    {
      type: 'DONATION_QUALITY',
      label: 'Donation Quality',
      icon: 'food-apple',
      description: 'Rate the quality and condition of the donated food',
    },
    {
      type: 'PICKUP_SERVICE',
      label: 'Pickup Service',
      icon: 'truck-delivery',
      description: 'Rate the pickup and delivery service',
    },
    {
      type: 'OVERALL_EXPERIENCE',
      label: 'Overall Experience',
      icon: 'star',
      description: 'Rate your overall experience with this user',
    },
    {
      type: 'VOLUNTEER_PERFORMANCE',
      label: 'Volunteer Performance',
      icon: 'account-check',
      description: 'Rate the volunteer\'s performance and helpfulness',
    },
  ];

  const criteriaOptions = [
    { key: 'punctuality', label: 'Punctuality', icon: 'clock' },
    { key: 'quality', label: 'Quality', icon: 'star' },
    { key: 'communication', label: 'Communication', icon: 'message' },
    { key: 'professionalism', label: 'Professionalism', icon: 'account-tie' },
    { key: 'helpfulness', label: 'Helpfulness', icon: 'hand-heart' },
  ];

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

  const renderStars = (score: number, onPress?: (score: number) => void) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => onPress?.(i)}
          style={styles.starButton}
        >
          <Icon
            name={i <= score ? 'star' : 'star-outline'}
            size={24}
            color={i <= score ? '#FFD700' : theme.colors.textSecondary}
          />
        </TouchableOpacity>
      );
    }
    return stars;
  };

  const renderCriteriaStars = (key: string, score: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <TouchableOpacity
          key={i}
          onPress={() => {
            const newCriteria = { ...criteria, [key]: i };
            setCriteria(newCriteria);
            setFormData({ ...formData, criteria: newCriteria as Record<string, number> });
          }}
          style={styles.criteriaStarButton}
        >
          <Icon
            name={i <= score ? 'star' : 'star-outline'}
            size={16}
            color={i <= score ? '#FFD700' : theme.colors.textSecondary}
          />
        </TouchableOpacity>
      );
    }
    return stars;
  };

  const validateForm = () => {
    if (!formData.toUserId) {
      Alert.alert('Error', 'Please select a user to rate');
      return false;
    }
    if (formData.score < 1 || formData.score > 5) {
      Alert.alert('Error', 'Please provide a valid rating score');
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const newRating = await createRating(formData);
      if (newRating) {
        Alert.alert('Success', 'Rating submitted successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to submit rating. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
            Create Rating
          </Text>
          <View style={styles.headerSpacer} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Rating Type Selection */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Rating Type
          </Text>
          <View style={styles.ratingTypesContainer}>
            {ratingTypes.map((ratingType) => (
              <TouchableOpacity
                key={ratingType.type}
                style={[
                  styles.ratingTypeCard,
                  formData.type === ratingType.type && {
                    backgroundColor: getRatingTypeColor(ratingType.type) + '20',
                    borderColor: getRatingTypeColor(ratingType.type),
                  }
                ]}
                onPress={() => setFormData({ ...formData, type: ratingType.type })}
              >
                <Icon
                  name={ratingType.icon as any}
                  size={24}
                  color={getRatingTypeColor(ratingType.type)}
                />
                <Text style={[styles.ratingTypeLabel, { color: theme.colors.textPrimary }]}>
                  {ratingType.label}
                </Text>
                <Text style={[styles.ratingTypeDescription, { color: theme.colors.textSecondary }]}>
                  {ratingType.description}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Overall Rating */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Overall Rating
          </Text>
          <View style={styles.starsContainer}>
            {renderStars(selectedScore, (score) => {
              setSelectedScore(score);
              setFormData({ ...formData, score });
            })}
          </View>
          <Text style={[styles.scoreText, { color: theme.colors.textSecondary }]}>
            {selectedScore} out of 5 stars
          </Text>
        </View>

        {/* Detailed Criteria */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Detailed Criteria
          </Text>
          <Text style={[styles.sectionSubtitle, { color: theme.colors.textSecondary }]}>
            Rate specific aspects of the experience
          </Text>
          
          {criteriaOptions.map((option) => (
            <View key={option.key} style={styles.criteriaRow}>
              <View style={styles.criteriaInfo}>
                <Icon name={option.icon as any} size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.criteriaLabel, { color: theme.colors.textPrimary }]}>
                  {option.label}
                </Text>
              </View>
              <View style={styles.criteriaStars}>
                {renderCriteriaStars(option.key, criteria[option.key as keyof RatingCriteria] || 5)}
              </View>
            </View>
          ))}
        </View>

        {/* Review */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Review (Optional)
          </Text>
          <FormInput
            placeholder="Share your experience..."
            value={formData.review || ''}
            onChangeText={(text) => setFormData({ ...formData, review: text })}
            icon="note-text"
            iconColor={theme.colors.primary}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Submit Button */}
        <View style={styles.submitContainer}>
          <ActionButton
            title="Submit Rating"
            onPress={handleSubmit}
            icon="send"
            variant="primary"
            loading={loading}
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
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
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
  section: {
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
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sectionSubtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  ratingTypesContainer: {
    gap: 12,
  },
  ratingTypeCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  ratingTypeLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  ratingTypeDescription: {
    fontSize: 12,
    textAlign: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 8,
  },
  starButton: {
    padding: 4,
  },
  scoreText: {
    fontSize: 16,
    textAlign: 'center',
    fontWeight: '600',
  },
  criteriaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  criteriaInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  criteriaLabel: {
    fontSize: 14,
    marginLeft: 8,
  },
  criteriaStars: {
    flexDirection: 'row',
  },
  criteriaStarButton: {
    padding: 2,
  },
  submitContainer: {
    marginBottom: 40,
  },
});

export default CreateRatingScreen; 