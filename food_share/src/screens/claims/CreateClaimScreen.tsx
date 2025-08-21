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
import { useClaims } from '../../hooks/useClaims';
import { useNavigation, useRoute } from '@react-navigation/native';
import { CreateClaimDto, Donation } from '../../types';
import ActionButton from '../../components/common/ActionButton';
import FormInput from '../../components/common/FormInput';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const CreateClaimScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  const { donationId } = route.params as { donationId: string };
  
  const { createClaim } = useClaims();
  
  const [donation, setDonation] = useState<Donation | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<CreateClaimDto>({
    donationId: donationId,
    requestedQuantity: 0,
    preferredPickupTime: '',
    requirements: '',
    notes: '',
  });

  useEffect(() => {
    loadDonationDetails();
  }, [donationId]);

  const loadDonationDetails = async () => {
    try {
      // In a real app, you'd fetch the donation details here
      // For now, we'll use mock data
      const mockDonation: Donation = {
        id: donationId,
        title: 'Fresh Vegetables',
        description: 'Fresh organic vegetables from local garden',
        category: 'vegetables',
        quantity: 10,
        unit: 'lbs',
        expiryDate: '2024-01-15',
        allergens: [],
        photos: [],
        pickupAddress: { 
          id: '1',
          type: 'pickup',
          street: '123 Main St', 
          city: 'Springfield', 
          state: 'IL', 
          postalCode: '62701', 
          country: 'USA', 
          latitude: 39.7817, 
          longitude: -89.6501,
          isDefault: false,
          createdAt: '2024-01-10',
          updatedAt: '2024-01-10'
        },
                pickupInstructions: 'Ring doorbell and leave on porch',
        isFree: true,
        currency: 'USD',
        dietaryInfo: [],
        availableTimeSlots: [],
        status: 'available',
        createdAt: '2024-01-10',
        updatedAt: '2024-01-10',
        donor: {} as any,
      };
      
      setDonation(mockDonation);
      
      // Pre-fill form with donation data
      setFormData(prev => ({
        ...prev,
        requestedQuantity: mockDonation.quantity,
      }));
    } catch (error) {
      console.error('Error loading donation details:', error);
      Alert.alert('Error', 'Failed to load donation details');
    }
  };

  const validateForm = (): boolean => {
    if (!formData.requestedQuantity || formData.requestedQuantity <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return false;
    }
    
    if (donation && formData.requestedQuantity > donation.quantity) {
      Alert.alert('Error', `Quantity cannot exceed available amount (${donation.quantity} ${donation.unit})`);
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const newClaim = await createClaim(formData);
      
      if (newClaim) {
        Alert.alert(
          'Success', 
          'Claim created successfully!',
          [
            {
              text: 'OK',
              onPress: () => navigation.navigate('ClaimsList' as never),
            },
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create claim');
    } finally {
      setLoading(false);
    }
  };

  if (!donation) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.textPrimary }]}>
            Loading donation details...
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
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => {
            // Navigate back to Dashboard instead of Claims tab
            navigation.navigate('Home' as never, { screen: 'Dashboard' } as never);
          }}
        >
          <Icon name="arrow-left" size={24} color={theme.colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
            Create Claim
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
            Submit a claim for this donation
          </Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Donation Info Card */}
        <View style={[styles.donationCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            Donation Details
          </Text>
          <Text style={[styles.donationTitle, { color: theme.colors.textPrimary }]}>
            {donation.title}
          </Text>
          <Text style={[styles.donationDescription, { color: theme.colors.textSecondary }]}>
            {donation.description}
          </Text>
          <View style={styles.donationInfo}>
            <View style={styles.infoRow}>
              <Icon name="scale" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Available: {donation.quantity} {donation.unit}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="tag" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Category: {donation.category}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="calendar" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Expires: {donation.expiryDate ? new Date(donation.expiryDate).toLocaleDateString() : 'No expiry date'}
              </Text>
            </View>
          </View>
        </View>

        {/* Claim Form */}
        <View style={[styles.formCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            Claim Information
          </Text>

          <FormInput
            placeholder="Quantity"
            value={formData.requestedQuantity?.toString() || ''}
            onChangeText={(text) => setFormData({ ...formData, requestedQuantity: parseFloat(text) || 0 })}
            icon="scale"
            iconColor={theme.colors.primary}
            keyboardType="numeric"
          />

          <FormInput
            placeholder="Requirements (Optional)"
            value={formData.requirements || ''}
            onChangeText={(text) => setFormData({ ...formData, requirements: text })}
            icon="information"
            iconColor={theme.colors.primary}
            multiline
            numberOfLines={3}
          />

          <FormInput
            placeholder="Preferred Pickup Time (Optional)"
            value={formData.preferredPickupTime || ''}
            onChangeText={(text) => setFormData({ ...formData, preferredPickupTime: text })}
            icon="clock"
            iconColor={theme.colors.primary}
          />

          <FormInput
            placeholder="Additional Notes (Optional)"
            value={formData.notes || ''}
            onChangeText={(text) => setFormData({ ...formData, notes: text })}
            icon="note-text"
            iconColor={theme.colors.primary}
            multiline
            numberOfLines={2}
          />
        </View>

        {/* Guidelines */}
        <View style={[styles.guidelinesCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            Claim Guidelines
          </Text>
          <View style={styles.guidelineItem}>
            <Icon name="check-circle" size={16} color={theme.colors.primary} />
            <Text style={[styles.guidelineText, { color: theme.colors.textSecondary }]}>
              Only claim what you can actually use
            </Text>
          </View>
          <View style={styles.guidelineItem}>
            <Icon name="check-circle" size={16} color={theme.colors.primary} />
            <Text style={[styles.guidelineText, { color: theme.colors.textSecondary }]}>
              Pick up within the specified time frame
            </Text>
          </View>
          <View style={styles.guidelineItem}>
            <Icon name="check-circle" size={16} color={theme.colors.primary} />
            <Text style={[styles.guidelineText, { color: theme.colors.textSecondary }]}>
              Communicate with the donor if needed
            </Text>
          </View>
          <View style={styles.guidelineItem}>
            <Icon name="check-circle" size={16} color={theme.colors.primary} />
            <Text style={[styles.guidelineText, { color: theme.colors.textSecondary }]}>
              Be respectful and punctual
            </Text>
          </View>
        </View>

        {/* Submit Button */}
        <ActionButton
          title={loading ? "Creating Claim..." : "Create Claim"}
          onPress={handleSubmit}
          icon={loading ? undefined : "plus"}
          variant="primary"
          size="large"
          disabled={loading}
          loading={loading}
        />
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
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    marginRight: 12,
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  donationCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  formCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  guidelinesCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  donationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  donationDescription: {
    fontSize: 14,
    marginBottom: 12,
  },
  donationInfo: {
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 8,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  quantityContainer: {
    flex: 2,
    marginRight: 8,
  },
  unitContainer: {
    flex: 1,
    marginLeft: 8,
  },
  guidelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  guidelineText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  submitButton: {
    marginBottom: 20,
  },
});

export default CreateClaimScreen; 