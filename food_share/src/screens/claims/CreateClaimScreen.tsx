import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  StatusBar,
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
  const [formData, setFormData] = useState<Omit<CreateClaimDto, 'quantity'> & { quantity: string }>({
    donationId: donationId,
    quantity: '',
    unit: '',
    pickupAddress: '',
    pickupInstructions: '',
    pickupTime: '',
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
          street: '123 Main St', 
          city: 'Springfield', 
          state: 'IL', 
          zipCode: '62701', 
          country: 'USA', 
          latitude: 39.7817, 
          longitude: -89.6501 
        },
        availableTimeSlots: [],
        status: 'available',
        createdAt: '2024-01-10',
        updatedAt: '2024-01-10',
        donorId: '1',
        donor: {} as any,
      };
      
      setDonation(mockDonation);
      
      // Pre-fill form with donation data
      setFormData(prev => ({
        ...prev,
        unit: mockDonation.unit,
        pickupAddress: `${mockDonation.pickupAddress.street}, ${mockDonation.pickupAddress.city}, ${mockDonation.pickupAddress.state} ${mockDonation.pickupAddress.zipCode}`,
      }));
    } catch (error) {
      console.error('Error loading donation details:', error);
      Alert.alert('Error', 'Failed to load donation details');
    }
  };

  const validateForm = (): boolean => {
    if (!formData.quantity.trim()) {
      Alert.alert('Error', 'Please enter the quantity');
      return false;
    }
    
    if (!formData.unit.trim()) {
      Alert.alert('Error', 'Please enter the unit');
      return false;
    }
    
    if (!formData.pickupAddress.trim()) {
      Alert.alert('Error', 'Please enter the pickup address');
      return false;
    }
    
    const quantity = parseFloat(formData.quantity);
    if (isNaN(quantity) || quantity <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return false;
    }
    
    if (donation && quantity > donation.quantity) {
      Alert.alert('Error', `Quantity cannot exceed available amount (${donation.quantity} ${donation.unit})`);
      return false;
    }
    
    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const newClaim = await createClaim({
        ...formData,
        quantity: parseFloat(formData.quantity),
      });
      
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
        <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
          Create Claim
        </Text>
        <Text style={[styles.headerSubtitle, { color: theme.colors.textSecondary }]}>
          Submit a claim for this donation
        </Text>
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
                Expires: {new Date(donation.expiryDate).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </View>

        {/* Claim Form */}
        <View style={[styles.formCard, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]}>
            Claim Information
          </Text>

          <View style={styles.formRow}>
            <View style={styles.quantityContainer}>
              <FormInput
                placeholder="Quantity"
                value={formData.quantity}
                onChangeText={(text) => setFormData({ ...formData, quantity: text })}
                icon="scale"
                iconColor={theme.colors.primary}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.unitContainer}>
              <FormInput
                placeholder="Unit"
                value={formData.unit}
                onChangeText={(text) => setFormData({ ...formData, unit: text })}
                icon="tag"
                iconColor={theme.colors.primary}
              />
            </View>
          </View>

          <FormInput
            placeholder="Pickup Address"
            value={formData.pickupAddress}
            onChangeText={(text) => setFormData({ ...formData, pickupAddress: text })}
            icon="map-marker"
            iconColor={theme.colors.primary}
          />

          <FormInput
            placeholder="Pickup Instructions (Optional)"
            value={formData.pickupInstructions || ''}
            onChangeText={(text) => setFormData({ ...formData, pickupInstructions: text })}
            icon="information"
            iconColor={theme.colors.primary}
            multiline
            numberOfLines={3}
          />

          <FormInput
            placeholder="Preferred Pickup Time (Optional)"
            value={formData.pickupTime || ''}
            onChangeText={(text) => setFormData({ ...formData, pickupTime: text })}
            icon="clock"
            iconColor={theme.colors.primary}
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