import React, { useState, useEffect } from 'react';

import { logger } from '../../utils/logger';
import {  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  StatusBar,
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useConfirmClaimMutation, useCancelClaimMutation, useCompleteClaimMutation } from '../../redux/services/api';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Claim, ClaimStatus } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ActionButton from '../../components/common/ActionButton';
import FormInput from '../../components/common/FormInput';

const ClaimDetailsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  
  // Safe route params extraction
  const getClaimId = (): string => {
    const params = route.params;
    if (!params || typeof params !== 'object' || !('claimId' in params)) {
      logger.warn('ClaimDetailsScreen: Invalid route params', params);
      navigation.goBack();
      return '';
    }
    return (params as any).claimId || '';
  };
  
  const claimId = getClaimId();
  
  const [confirmClaimMutation] = useConfirmClaimMutation();
  const [cancelClaimMutation] = useCancelClaimMutation();
  const [completeClaimMutation] = useCompleteClaimMutation();
  
  const [claim, setClaim] = useState<Claim | null>(null);
  const [actions, setActions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  useEffect(() => {
    loadClaimDetails();
  }, [claimId]);

  const loadClaimDetails = async () => {
    try {
      setLoading(true);
      // In a real app, you'd fetch the claim details here
      // For now, we'll use mock data
             const mockClaim: Claim = {
         id: claimId,
         donationId: '1',
         donation: {
           id: '1',
           title: 'Fresh Vegetables',
           donor: {
             id: '1',
             email: 'john@example.com',
             profile: {
               firstName: 'John',
               lastName: 'Doe',
               displayName: 'John Doe',
               avatar: 'https://via.placeholder.com/150',
               organizationName: undefined,
               phoneNumber: '+1234567890'
             }
           },
           address: { 
             id: '1',
             street: '123 Main St', 
             city: 'Springfield', 
             state: 'IL', 
             postalCode: '62701', 
             country: 'USA',
             latitude: 39.7817,
             longitude: -89.6501,
             landmark: 'Near the park',
             instructions: 'Ring the doorbell'
           }
         },
         claimantId: '2',
         claimant: {
           id: '2',
           email: 'jane@example.com',
           profile: {
             firstName: 'Jane',
             lastName: 'Smith',
             displayName: 'Jane Smith',
             avatar: 'https://via.placeholder.com/150',
             organizationName: undefined,
             phoneNumber: '+1234567891'
           }
         },
         status: 'PENDING',
         requestedQuantity: 5,
         confirmedQuantity: 5,
         notes: 'Please call when arriving',
         createdAt: '2024-01-10T10:00:00Z',
         updatedAt: '2024-01-10T10:00:00Z',
       };
      
      setClaim(mockClaim);
      
      // Load claim actions - not implemented in current hook
      setActions([]);
    } catch (error) {
      logger.error('Error loading claim details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: ClaimStatus) => {
    switch (status) {
      case 'PENDING':
        return '#FF9800';
      case 'CONFIRMED':
        return '#2196F3';
      case 'CONFIRMED':
        return '#9C27B0';
      case 'DELIVERED':
        return '#FF5722';
      case 'COMPLETED':
        return '#4CAF50';
      case 'CANCELLED':
        return '#F44336';
      case 'CANCELLED':
        return '#757575';
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: ClaimStatus) => {
    switch (status) {
      case 'PENDING':
        return 'clock-outline';
      case 'CONFIRMED':
        return 'check-circle-outline';
      case 'CONFIRMED':
        return 'calendar-clock';
      case 'DELIVERED':
        return 'truck-delivery';
      case 'COMPLETED':
        return 'check-circle';
      case 'CANCELLED':
        return 'close-circle';
      case 'CANCELLED':
        return 'alert-circle';
      default:
        return 'help-circle';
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

  const handleConfirmClaim = async () => {
    if (!claim) return;

    setActionLoading(true);
    try {
      const updatedClaim = await confirmClaimMutation({
        id: claim.id,
        data: {
          id: claim.id,
          confirmedQuantity: claim.confirmedQuantity || claim.requestedQuantity,
          scheduledPickupTime: claim.scheduledPickupTime,
          notes: claim.notes,
        }
      }).unwrap();
      
      if (updatedClaim) {
        setClaim(updatedClaim);
        Alert.alert('Success', 'Claim confirmed successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to confirm claim');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelClaim = async () => {
    if (!claim || !cancelReason.trim()) return;

    setActionLoading(true);
    try {
      const updatedClaim = await cancelClaimMutation({
        id: claim.id,
        reason: cancelReason
      }).unwrap();
      
      if (updatedClaim) {
        setClaim(updatedClaim);
        setShowCancelModal(false);
        setCancelReason('');
        Alert.alert('Success', 'Claim cancelled successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to cancel claim');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteClaim = async () => {
    if (!claim) return;

    setActionLoading(true);
    try {
      const updatedClaim = await completeClaimMutation(claim.id).unwrap();
      
      if (updatedClaim) {
        setClaim(updatedClaim);
        Alert.alert('Success', 'Claim completed successfully!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to complete claim');
    } finally {
      setActionLoading(false);
    }
  };

  const renderActionButtons = () => {
    if (!claim) return null;

    switch (claim.status) {
      case 'PENDING':
        return (
          <View style={styles.actionButtons}>
            <ActionButton
              title="Confirm Claim"
              onPress={handleConfirmClaim}
              icon="check"
              variant="primary"
              loading={actionLoading}
            />
            <ActionButton
              title="Cancel Claim"
              onPress={() => setShowCancelModal(true)}
              icon="close"
              variant="secondary"
            />
          </View>
        );
      
      case 'CONFIRMED':
        return (
          <View style={styles.actionButtons}>
            <ActionButton
              title="Start Pickup"
              onPress={() => {/* Handle start pickup */}}
              icon="play"
              variant="primary"
            />
            <ActionButton
              title="Cancel Claim"
              onPress={() => setShowCancelModal(true)}
              icon="close"
              variant="secondary"
            />
          </View>
        );
      
      case 'SCHEDULED':
        return (
          <View style={styles.actionButtons}>
            <ActionButton
              title="Mark as In Transit"
              onPress={() => {/* Handle in transit */}}
              icon="truck"
              variant="primary"
            />
            <ActionButton
              title="Cancel Claim"
              onPress={() => setShowCancelModal(true)}
              icon="close"
              variant="secondary"
            />
          </View>
        );
      
      case 'IN_TRANSIT':
        return (
          <View style={styles.actionButtons}>
            <ActionButton
              title="Mark as Delivered"
              onPress={() => {/* Handle delivered */}}
              icon="truck-delivery"
              variant="primary"
            />
          </View>
        );
      
      case 'DELIVERED':
        return (
          <View style={styles.actionButtons}>
            <ActionButton
              title="Complete Claim"
              onPress={handleCompleteClaim}
              icon="check-circle"
              variant="primary"
              loading={actionLoading}
            />
          </View>
        );
      
      case 'COMPLETED':
      case 'CANCELLED':
      case 'EXPIRED':
        return (
          <View style={styles.actionButtons}>
            <Text style={[styles.statusMessageText, { color: theme.colors.textSecondary }]}>
              This claim is {claim.status.toLowerCase()}
            </Text>
          </View>
        );
      
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.textPrimary }]}>
            Loading claim details...
          </Text>
        </View>
      </View>
    );
  }

  if (!claim) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={64} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.textPrimary }]}>
            Claim not found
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
          onPress={() => navigation.goBack()}
        >
          <Icon name="arrow-left" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.textPrimary }]}>
          Claim Details
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.statusHeader}>
            <Icon 
              name={getStatusIcon(claim.status)} 
              size={24} 
              color={getStatusColor(claim.status)} 
            />
            <Text style={[styles.statusText, { color: getStatusColor(claim.status) }]}>
              {claim.status.replace('_', ' ').toUpperCase()}
            </Text>
          </View>
          <Text style={[styles.statusDescription, { color: theme.colors.textSecondary }]}>
            Claim created on {formatDate(claim.createdAt)}
          </Text>
        </View>

        {/* Donation Details */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Donation Details
          </Text>
          <Text style={[styles.donationTitle, { color: theme.colors.textPrimary }]}>
            {claim.donation.title}
          </Text>
          <Text style={[styles.donationDescription, { color: theme.colors.textSecondary }]}>
            Fresh organic vegetables from local garden
          </Text>
          <View style={styles.donationInfo}>
            <View style={styles.infoRow}>
              <Icon name="scale" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                {claim.confirmedQuantity || claim.requestedQuantity} lbs
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Icon name="tag" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Vegetables
              </Text>
            </View>
          </View>
        </View>

        {/* Pickup Details */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Pickup Details
          </Text>
          <View style={styles.pickupInfo}>
            <View style={styles.infoRow}>
              <Icon name="map-marker" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                {claim.donation?.address ? 
                  `${claim.donation.address.street || ''}, ${claim.donation.address.city || ''}`.replace(/^,\s*|,\s*$/, '') || 'Location not specified' :
                  'Location not specified'
                }
              </Text>
            </View>
            {claim.scheduledPickupTime && (
              <View style={styles.infoRow}>
                <Icon name="clock" size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                  {formatDate(claim.scheduledPickupTime)}
                </Text>
              </View>
            )}
            {claim.requirements && (
              <View style={styles.infoRow}>
                <Icon name="information" size={16} color={theme.colors.textSecondary} />
                <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                  {claim.requirements}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Claim Actions */}
        {renderActionButtons()}

        {/* Action History */}
        {actions.length > 0 && (
          <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Action History
            </Text>
            {actions.map((action, index) => (
              <View key={index} style={styles.actionItem}>
                <View style={styles.actionHeader}>
                  <Icon name="history" size={16} color={theme.colors.textSecondary} />
                  <Text style={[styles.actionType, { color: theme.colors.textPrimary }]}>
                    {action.action}
                  </Text>
                  <Text style={[styles.actionTime, { color: theme.colors.textSecondary }]}>
                    {formatDate(action.timestamp)}
                  </Text>
                </View>
                <Text style={[styles.actionNotes, { color: theme.colors.textSecondary }]}>
                  {action.notes || 'No notes'}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Cancel Modal */}
      <Modal
        visible={showCancelModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCancelModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.modalTitle, { color: theme.colors.textPrimary }]}>
              Cancel Claim
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.colors.textSecondary }]}>
              Please provide a reason for cancelling this claim
            </Text>
            <FormInput
              placeholder="Reason for cancellation"
              value={cancelReason}
              onChangeText={setCancelReason}
              multiline
              numberOfLines={3}
            />
            <View style={styles.modalButtons}>
              <ActionButton
                title="Cancel"
                onPress={() => setShowCancelModal(false)}
                variant="secondary"
              />
              <ActionButton
                title="Confirm Cancellation"
                onPress={handleCancelClaim}
                variant="primary"
                loading={actionLoading}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    marginTop: 16,
  },
  statusCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  statusDescription: {
    fontSize: 14,
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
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
  pickupInfo: {
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  statusMessageText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 12,
  },
  actionItem: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  actionType: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  actionTime: {
    fontSize: 12,
  },
  actionNotes: {
    fontSize: 14,
    marginLeft: 24,
    fontStyle: 'italic',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});

export default ClaimDetailsScreen; 