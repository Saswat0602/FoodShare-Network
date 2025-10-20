import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Alert, TextInput, Modal } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../hooks/useAuth';
import { useClaims } from '../../hooks/useClaims';
import { useRoute } from '@react-navigation/native';
import Header from '../../components/common/Header';
import ActionButton from '../../components/common/ActionButton';
import Card from '../../components/common/Card';
import StatusBadge from '../../components/common/StatusBadge';
import { Claim } from '../../types/claims';
import { logger } from '../../utils/logger';

const DonorClaimManagementScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { getUserClaims, confirmClaim, rejectClaim, getClaimById } = useClaims();
  const route = useRoute();
  
  const [claims, setClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [scheduledPickupTime, setScheduledPickupTime] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  // Get claimId from route params
  const getClaimId = (): string => {
    const params = route.params;
    if (!params || typeof params !== 'object' || !('claimId' in params)) {
      return '';
    }
    return (params as any).claimId || '';
  };

  const claimId = getClaimId();

  useEffect(() => {
    if (claimId) {
      loadSpecificClaim();
    } else {
      loadClaims();
    }
  }, [claimId]);

  const loadClaims = useCallback(async () => {
    try {
      setIsLoading(true);
      const donorClaims = await getUserClaims('donor');
      setClaims(donorClaims);
    } catch (error) {
      logger.error('Error loading claims:', error);
      Alert.alert('Error', 'Failed to load claims');
    } finally {
      setIsLoading(false);
    }
  }, [getUserClaims]);

  const loadSpecificClaim = useCallback(async () => {
    try {
      setIsLoading(true);
      const claim = await getClaimById(claimId);
      if (claim) {
        setClaims([claim]);
        setSelectedClaim(claim);
      } else {
        Alert.alert('Error', 'Claim not found');
        navigation.goBack();
      }
    } catch (error) {
      logger.error('Error loading claim:', error);
      Alert.alert('Error', 'Failed to load claim');
      navigation.goBack();
    } finally {
      setIsLoading(false);
    }
  }, [claimId, getClaimById, navigation]);

  const handleAcceptClaim = useCallback(async () => {
    if (!selectedClaim || !scheduledPickupTime) {
      Alert.alert('Error', 'Please provide a scheduled pickup time');
      return;
    }

    try {
      const updatedClaim = await confirmClaim(selectedClaim.id, {
        claimId: selectedClaim.id,
        scheduledPickupTime,
        notes: `Pickup scheduled for ${scheduledPickupTime}`,
      });

      if (updatedClaim) {
        Alert.alert(
          'Success',
          'Claim accepted successfully! The claimant has been notified.',
          [{ text: 'OK', onPress: () => {
            setShowAcceptModal(false);
            setSelectedClaim(null);
            setScheduledPickupTime('');
            loadClaims();
          }}]
        );
      }
    } catch (error) {
      logger.error('Error accepting claim:', error);
      Alert.alert('Error', 'Failed to accept claim. Please try again.');
    }
  }, [selectedClaim, scheduledPickupTime, confirmClaim, loadClaims]);

  const handleRejectClaim = useCallback(async () => {
    if (!selectedClaim || !rejectionReason.trim()) {
      Alert.alert('Error', 'Please provide a reason for rejection');
      return;
    }

    try {
      const updatedClaim = await rejectClaim(selectedClaim.id, {
        claimId: selectedClaim.id,
        reason: rejectionReason,
      });

      if (updatedClaim) {
        Alert.alert(
          'Success',
          'Claim rejected successfully! The claimant has been notified.',
          [{ text: 'OK', onPress: () => {
            setShowRejectModal(false);
            setSelectedClaim(null);
            setRejectionReason('');
            loadClaims();
          }}]
        );
      }
    } catch (error) {
      logger.error('Error rejecting claim:', error);
      Alert.alert('Error', 'Failed to reject claim. Please try again.');
    }
  }, [selectedClaim, rejectionReason, rejectClaim, loadClaims]);

  const getClaimantName = (claim: Claim): string => {
    const { firstName, lastName, displayName, organizationName } = claim.claimant.profile;
    
    if (displayName) return displayName;
    if (organizationName) return organizationName;
    if (firstName && lastName) return `${firstName} ${lastName}`;
    if (firstName) return firstName;
    
    return 'Unknown';
  };

  const getClaimantContact = (claim: Claim): string => {
    return claim.claimant.email;
  };

  if (isLoading) {
    return (
      <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>
        <Header 
          title="Claim Management"
          showBackButton
          onBackPress={() => navigation.goBack()}
        />
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: theme.colors.textSecondary }}>Loading claims...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={{ backgroundColor: theme.colors.background, flex: 1 }}>
      <Header 
        title="Claim Management"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
        {claims.length === 0 ? (
          <Card style={{ padding: 20, alignItems: 'center' }}>
            <Text style={{ 
              fontSize: 16, 
              color: theme.colors.textSecondary, 
              textAlign: 'center' 
            }}>
              No claims found for your donations
            </Text>
          </Card>
        ) : (
          claims.map((claim) => (
            <Card key={claim.id} style={{ marginBottom: 16 }}>
              <View style={{ padding: 16 }}>
                {/* Header */}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ 
                      fontSize: 18, 
                      fontWeight: '600', 
                      color: theme.colors.textPrimary, 
                      marginBottom: 4 
                    }}>
                      {claim.donation.title}
                    </Text>
                    <Text style={{ 
                      fontSize: 14, 
                      color: theme.colors.textSecondary 
                    }}>
                      Claimed by: {getClaimantName(claim)}
                    </Text>
                  </View>
                  <StatusBadge status={claim.status} size="small" />
                </View>

                {/* Claim Details */}
                <View style={{ marginBottom: 12 }}>
                  <Text style={{ 
                    fontSize: 14, 
                    color: theme.colors.textSecondary, 
                    marginBottom: 4 
                  }}>
                    Requested Quantity: {claim.requestedQuantity} lbs
                  </Text>
                  {claim.preferredPickupTime && (
                    <Text style={{ 
                      fontSize: 14, 
                      color: theme.colors.textSecondary, 
                      marginBottom: 4 
                    }}>
                      Preferred Time: {claim.preferredPickupTime}
                    </Text>
                  )}
                  {claim.requirements && (
                    <Text style={{ 
                      fontSize: 14, 
                      color: theme.colors.textSecondary, 
                      marginBottom: 4 
                    }}>
                      Requirements: {claim.requirements}
                    </Text>
                  )}
                  {claim.notes && (
                    <Text style={{ 
                      fontSize: 14, 
                      color: theme.colors.textSecondary, 
                      marginBottom: 4 
                    }}>
                      Notes: {claim.notes}
                    </Text>
                  )}
                </View>

                {/* Claimant Contact Info */}
                <View style={{ 
                  backgroundColor: theme.colors.primary + '10', 
                  padding: 12, 
                  borderRadius: 8, 
                  marginBottom: 12 
                }}>
                  <Text style={{ 
                    fontSize: 14, 
                    fontWeight: '500', 
                    color: theme.colors.primary, 
                    marginBottom: 4 
                  }}>
                    Claimant Contact
                  </Text>
                  <Text style={{ 
                    fontSize: 14, 
                    color: theme.colors.textPrimary 
                  }}>
                    Email: {getClaimantContact(claim)}
                  </Text>
                  {claim.claimant.profile.phoneNumber && (
                    <Text style={{ 
                      fontSize: 14, 
                      color: theme.colors.textPrimary 
                    }}>
                      Phone: {claim.claimant.profile.phoneNumber}
                    </Text>
                  )}
                </View>

                {/* Action Buttons */}
                {claim.status === 'PENDING' && (
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <ActionButton
                      title="Accept"
                      onPress={() => {
                        setSelectedClaim(claim);
                        setShowAcceptModal(true);
                      }}
                      variant="primary"
                      size="medium"
                      containerStyle={{ flex: 1 }}
                    />
                    <ActionButton
                      title="Reject"
                      onPress={() => {
                        setSelectedClaim(claim);
                        setShowRejectModal(true);
                      }}
                      variant="outline"
                      size="medium"
                      containerStyle={{ flex: 1, borderColor: theme.colors.error }}
                      textStyle={{ color: theme.colors.error }}
                    />
                  </View>
                )}

                {claim.status === 'CONFIRMED' && claim.scheduledPickupTime && (
                  <View style={{ 
                    backgroundColor: theme.colors.success + '10', 
                    padding: 12, 
                    borderRadius: 8 
                  }}>
                    <Text style={{ 
                      fontSize: 14, 
                      fontWeight: '500', 
                      color: theme.colors.success 
                    }}>
                      Pickup Scheduled: {new Date(claim.scheduledPickupTime).toLocaleString()}
                    </Text>
                  </View>
                )}
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      {/* Accept Claim Modal */}
      <Modal
        visible={showAcceptModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAcceptModal(false)}
      >
        <View style={{ 
          flex: 1, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          justifyContent: 'center', 
          alignItems: 'center',
          padding: 20 
        }}>
          <Card style={{ width: '100%', maxWidth: 400 }}>
            <View style={{ padding: 20 }}>
              <Text style={{ 
                fontSize: 18, 
                fontWeight: '600', 
                color: theme.colors.textPrimary, 
                marginBottom: 16 
              }}>
                Accept Claim
              </Text>
              
              <Text style={{ 
                fontSize: 14, 
                color: theme.colors.textSecondary, 
                marginBottom: 16 
              }}>
                Schedule a pickup time for this claim:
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
                  marginBottom: 16,
                }}
                value={scheduledPickupTime}
                onChangeText={setScheduledPickupTime}
                placeholder="e.g., Tomorrow 2 PM, Weekend morning, etc."
                placeholderTextColor={theme.colors.textHint}
              />

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <ActionButton
                  title="Cancel"
                  onPress={() => {
                    setShowAcceptModal(false);
                    setSelectedClaim(null);
                    setScheduledPickupTime('');
                  }}
                  variant="outline"
                  size="medium"
                  containerStyle={{ flex: 1 }}
                />
                <ActionButton
                  title="Accept"
                  onPress={handleAcceptClaim}
                  variant="primary"
                  size="medium"
                  containerStyle={{ flex: 1 }}
                />
              </View>
            </View>
          </Card>
        </View>
      </Modal>

      {/* Reject Claim Modal */}
      <Modal
        visible={showRejectModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowRejectModal(false)}
      >
        <View style={{ 
          flex: 1, 
          backgroundColor: 'rgba(0,0,0,0.5)', 
          justifyContent: 'center', 
          alignItems: 'center',
          padding: 20 
        }}>
          <Card style={{ width: '100%', maxWidth: 400 }}>
            <View style={{ padding: 20 }}>
              <Text style={{ 
                fontSize: 18, 
                fontWeight: '600', 
                color: theme.colors.textPrimary, 
                marginBottom: 16 
              }}>
                Reject Claim
              </Text>
              
              <Text style={{ 
                fontSize: 14, 
                color: theme.colors.textSecondary, 
                marginBottom: 16 
              }}>
                Please provide a reason for rejecting this claim:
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
                  marginBottom: 16,
                }}
                value={rejectionReason}
                onChangeText={setRejectionReason}
                placeholder="Enter reason for rejection..."
                multiline
                numberOfLines={3}
                placeholderTextColor={theme.colors.textHint}
              />

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <ActionButton
                  title="Cancel"
                  onPress={() => {
                    setShowRejectModal(false);
                    setSelectedClaim(null);
                    setRejectionReason('');
                  }}
                  variant="outline"
                  size="medium"
                  containerStyle={{ flex: 1 }}
                />
                <ActionButton
                  title="Reject"
                  onPress={handleRejectClaim}
                  variant="outline"
                  size="medium"
                  containerStyle={{ flex: 1, borderColor: theme.colors.error }}
                  textStyle={{ color: theme.colors.error }}
                />
              </View>
            </View>
          </Card>
        </View>
      </Modal>
    </View>
  );
};

export default DonorClaimManagementScreen;
