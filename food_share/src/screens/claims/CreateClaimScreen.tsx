import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Alert, TextInput } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useDonations } from '../../hooks/useDonations';
import { useClaims } from '../../hooks/useClaims';
import Header from '../../components/common/Header';
import ActionButton from '../../components/common/ActionButton';
import Card from '../../components/common/Card';
import { Donation } from '../../types/donations';
import { logger } from '../../utils/logger';

interface CreateClaimScreenProps {
  route: {
    params: {
      donationId: string;
    };
  };
  navigation: any;
}

const CreateClaimScreen: React.FC<CreateClaimScreenProps> = ({ route, navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { getDonationById } = useDonations();
  const { createClaim } = useClaims();
  
  const { donationId } = route.params;
  
  const [donation, setDonation] = useState<Donation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form data
  const [requestedQuantity, setRequestedQuantity] = useState<string>('');
  const [preferredPickupTime, setPreferredPickupTime] = useState<string>('');
  const [requirements, setRequirements] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  useEffect(() => {
    loadDonation();
  }, [donationId]);

  const loadDonation = useCallback(async () => {
    try {
      setIsLoading(true);
      const donationData = await getDonationById(donationId);
      if (donationData) {
        setDonation(donationData);
        // Pre-fill quantity with full donation quantity
        setRequestedQuantity(donationData.quantity.toString());
      }
    } catch (error) {
      logger.error('Error loading donation:', error);
      Alert.alert('Error', 'Failed to load donation details');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  }, [donationId, getDonationById, navigation]);

  const handleSubmitClaim = useCallback(async () => {
    if (!donation || !user) return;

    // Validation
    if (!requestedQuantity || parseFloat(requestedQuantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    if (parseFloat(requestedQuantity) > donation.quantity) {
      Alert.alert('Error', 'Requested quantity cannot exceed available quantity');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const claim = await createClaim({
        donationId: donation.id,
        requestedQuantity: parseFloat(requestedQuantity),
        preferredPickupTime: preferredPickupTime || undefined,
        requirements: requirements || undefined,
        notes: notes || undefined,
      });

      if (claim) {
        Alert.alert(
          'Success',
          'Your claim has been submitted successfully! The donor will be notified and can accept or reject your claim.',
          [
            { 
              text: 'OK', 
              onPress: () => navigation.goBack() 
            }
          ]
        );
      }
    } catch (error) {
      logger.error('Error creating claim:', error);
      Alert.alert('Error', 'Failed to submit claim. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [donation, user, requestedQuantity, preferredPickupTime, requirements, notes, createClaim, navigation]);

  if (isLoading) {
    return (
      <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>
        <Header 
          title="Create Claim"
          showBackButton
          onBackPress={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: theme.colors.textSecondary }}>Loading donation details...</Text>
        </View>
      </View>
    );
  }

  if (!donation) {
    return (
      <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>
        <Header 
          title="Create Claim"
          showBackButton
          onBackPress={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ color: theme.colors.error, textAlign: 'center', marginBottom: 16 }}>
            Donation not found
          </Text>
          <ActionButton
            title="Go Back"
            onPress={() => navigation.goBack()}
            variant="secondary"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <Header 
        title="Create Claim"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        {/* Donation Info */}
        <Card style={{ marginBottom: 20 }}>
          <View style={{ padding: 16 }}>
            <Text style={{ 
              fontSize: 18, 
              fontWeight: '600', 
              color: theme.colors.textPrimary, 
              marginBottom: 8 
            }}>
              {donation.title}
            </Text>
            <Text style={{ 
              fontSize: 14, 
              color: theme.colors.textSecondary, 
              marginBottom: 12 
            }}>
              {donation.description}
            </Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14, color: theme.colors.textSecondary }}>
                Available: {donation.quantity} {donation.unit}
              </Text>
              <Text style={{ fontSize: 14, color: theme.colors.textSecondary }}>
                Category: {donation.category}
              </Text>
            </View>
          </View>
        </Card>

        {/* Claim Form */}
        <Card style={{ marginBottom: 20 }}>
          <View style={{ padding: 16 }}>
            <Text style={{ 
              fontSize: 16, 
              fontWeight: '600', 
              color: theme.colors.textPrimary, 
              marginBottom: 16 
            }}>
              Claim Details
            </Text>

            {/* Requested Quantity */}
            <View style={{ marginBottom: 16 }}>
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '500', 
                color: theme.colors.textPrimary, 
                marginBottom: 8 
              }}>
                Requested Quantity *
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  color: theme.colors.textPrimary,
                  backgroundColor: theme.colors.surface,
                }}
                value={requestedQuantity}
                onChangeText={setRequestedQuantity}
                placeholder="Enter quantity"
                keyboardType="numeric"
                placeholderTextColor={theme.colors.textHint}
              />
              <Text style={{ 
                fontSize: 12, 
                color: theme.colors.textHint, 
                marginTop: 4 
              }}>
                Available: {donation.quantity} {donation.unit}
              </Text>
            </View>

            {/* Preferred Pickup Time */}
            <View style={{ marginBottom: 16 }}>
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '500', 
                color: theme.colors.textPrimary, 
                marginBottom: 8 
              }}>
                Preferred Pickup Time
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  color: theme.colors.textPrimary,
                  backgroundColor: theme.colors.surface,
                }}
                value={preferredPickupTime}
                onChangeText={setPreferredPickupTime}
                placeholder="e.g., Tomorrow morning, Weekend, etc."
                placeholderTextColor={theme.colors.textHint}
              />
            </View>

            {/* Special Requirements */}
            <View style={{ marginBottom: 16 }}>
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '500', 
                color: theme.colors.textPrimary, 
                marginBottom: 8 
              }}>
                Special Requirements
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  color: theme.colors.textPrimary,
                  backgroundColor: theme.colors.surface,
                  minHeight: 80,
                  textAlignVertical: 'top',
                }}
                value={requirements}
                onChangeText={setRequirements}
                placeholder="Any special requirements or instructions..."
                multiline
                numberOfLines={3}
                placeholderTextColor={theme.colors.textHint}
              />
            </View>

            {/* Additional Notes */}
            <View style={{ marginBottom: 16 }}>
              <Text style={{ 
                fontSize: 14, 
                fontWeight: '500', 
                color: theme.colors.textPrimary, 
                marginBottom: 8 
              }}>
                Additional Notes
              </Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: theme.colors.border,
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  color: theme.colors.textPrimary,
                  backgroundColor: theme.colors.surface,
                  minHeight: 80,
                  textAlignVertical: 'top',
                }}
                value={notes}
                onChangeText={setNotes}
                placeholder="Any additional information for the donor..."
                multiline
                numberOfLines={3}
                placeholderTextColor={theme.colors.textHint}
              />
            </View>
          </View>
        </Card>

        {/* Submit Button */}
        <ActionButton
          title={isSubmitting ? 'Submitting Claim...' : 'Submit Claim'}
          onPress={handleSubmitClaim}
          disabled={isSubmitting}
          variant="primary"
          size="large"
        />
      </ScrollView>
    </View>
  );
};

export default CreateClaimScreen;