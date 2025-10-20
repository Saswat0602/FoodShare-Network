import React, { useState, useEffect } from 'react';

import { logger } from '../../utils/logger';
import {  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { usePickups } from '../../hooks/usePickups';
import { useNavigation, useRoute } from '@react-navigation/native';
import { PickupAssignment, PickupStatus, PickupLog } from '../../types';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import ActionButton from '../../components/common/ActionButton';

const PickupDetailsScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const route = useRoute();
  
  // Safe route params extraction
  const getPickupId = (): string => {
    const params = route.params;
    if (!params || typeof params !== 'object' || !('pickupId' in params)) {
      logger.warn('PickupDetailsScreen: Invalid route params', params);
      navigation.goBack();
      return '';
    }
    return (params as any).pickupId || '';
  };
  
  const pickupId = getPickupId();
  
  const { 
    acceptPickup, 
    startPickup, 
    completePickup, 
    getPickupLogs,
    getPickupLocations 
  } = usePickups();

  const [pickup, setPickup] = useState<PickupAssignment | null>(null);
  const [logs, setLogs] = useState<PickupLog[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadPickupDetails();
  }, [pickupId]);

  const loadPickupDetails = async () => {
    setLoading(true);
    try {
      // In a real app, you'd fetch the pickup details here
      // For now, we'll use mock data
      const mockPickup: PickupAssignment = {
        id: pickupId,
        claimId: '1',
        claim: {
          id: '1',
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
          status: 'CONFIRMED',
          requestedQuantity: 5,
          confirmedQuantity: 5,

          scheduledPickupTime: '2024-01-12T14:00:00Z',
          requirements: 'Ring doorbell and leave on porch',
          notes: 'Please call when arriving',
          createdAt: '2024-01-10T10:00:00Z',
          updatedAt: '2024-01-10T10:00:00Z',
        },
        volunteerId: '3',
        volunteer: {
          id: '3',
          email: 'volunteer@example.com',
          role: 'volunteer',
          userType: 'individual',
          isActive: true,
          isVerified: true,
          // verificationStatus: 'verified', // Removed as it's not in User type
          profile: {
            id: '3',
            userId: '3',
            firstName: 'John',
            lastName: 'Doe',
            displayName: 'John Doe',
            avatar: undefined,
            bio: 'Dedicated volunteer',
            organizationName: undefined,
            serviceRadius: 15,
            canReceiveDonations: false,
            canMakeDonations: true,
            canVolunteer: true,

            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01',
        },
        status: 'ASSIGNED',
        assignedAt: '2024-01-10T12:00:00Z',
        acceptedAt: undefined,
        startedAt: undefined,
        completedAt: undefined,
        estimatedDistance: 5.2,
        estimatedDuration: 45,
        actualDistance: undefined,
        actualDuration: undefined,
        compensation: 15,
        compensationType: 'fixed',
        pickupLocations: [],
        pickupLogs: [],
        createdAt: '2024-01-10T12:00:00Z',
        updatedAt: '2024-01-10T12:00:00Z',
      };

      setPickup(mockPickup);
      
      // Load logs and locations
      const pickupLogs = await getPickupLogs(pickupId);
      const pickupLocations = await getPickupLocations(pickupId);
      
      setLogs(pickupLogs);
      setLocations(pickupLocations);
    } catch (error) {
      logger.error('Error loading pickup details:', error);
      Alert.alert('Error', 'Failed to load pickup details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: PickupStatus) => {
    switch (status) {
      case 'ASSIGNED':
        return '#FF9800';
      case 'ACCEPTED':
        return '#2196F3';
      case 'EN_ROUTE':
        return '#9C27B0';
      case 'ARRIVED':
        return '#FF5722';
      case 'PICKED_UP':
        return '#4CAF50';
      case 'DELIVERED':
        return '#4CAF50';
      case 'COMPLETED':
        return '#4CAF50';
      case 'CANCELLED':
        return '#F44336';
      default:
        return theme.colors.textSecondary;
    }
  };

  const getStatusIcon = (status: PickupStatus) => {
    switch (status) {
      case 'ASSIGNED':
        return 'clock-outline';
      case 'ACCEPTED':
        return 'check-circle-outline';
      case 'EN_ROUTE':
        return 'truck-delivery';
      case 'ARRIVED':
        return 'map-marker-check';
      case 'PICKED_UP':
        return 'package-variant';
      case 'DELIVERED':
        return 'package-variant-check';
      case 'COMPLETED':
        return 'check-circle';
      case 'CANCELLED':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleAcceptPickup = async () => {
    if (!pickup) return;

    setActionLoading(true);
    try {
      const updatedPickup = await acceptPickup(pickup.id);
      if (updatedPickup) {
        setPickup(updatedPickup);
        Alert.alert('Success', 'Pickup assignment accepted successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to accept pickup assignment');
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartPickup = async () => {
    if (!pickup) return;

    setActionLoading(true);
    try {
      // In a real app, you'd get the current location
      const currentLocation = { latitude: 39.7817, longitude: -89.6501 };
      const updatedPickup = await startPickup(pickup.id, currentLocation);
      if (updatedPickup) {
        setPickup(updatedPickup);
        Alert.alert('Success', 'Pickup journey started');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to start pickup journey');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompletePickup = async () => {
    if (!pickup) return;

    setActionLoading(true);
    try {
      const updatedPickup = await completePickup(pickup.id);
      if (updatedPickup) {
        setPickup(updatedPickup);
        Alert.alert('Success', 'Pickup completed successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to complete pickup');
    } finally {
      setActionLoading(false);
    }
  };

  const renderActionButtons = () => {
    if (!pickup) return null;

    switch (pickup.status) {
      case 'ASSIGNED':
        return (
          <View style={styles.actionButtons}>
            <ActionButton
              title="Accept Pickup"
              onPress={handleAcceptPickup}
              icon="check"
              variant="primary"
              loading={actionLoading}
            />
          </View>
        );
      
      case 'ACCEPTED':
        return (
          <View style={styles.actionButtons}>
            <ActionButton
              title="Start Journey"
              onPress={handleStartPickup}
              icon="play"
              variant="primary"
              loading={actionLoading}
            />
          </View>
        );
      
      case 'EN_ROUTE':
        return (
          <View style={styles.actionButtons}>
            <ActionButton
              title="Complete Pickup"
              onPress={handleCompletePickup}
              icon="check-circle"
              variant="primary"
              loading={actionLoading}
            />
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
            Loading pickup details...
          </Text>
        </View>
      </View>
    );
  }

  if (!pickup) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.errorContainer}>
          <Icon name="alert-circle" size={64} color={theme.colors.error} />
          <Text style={[styles.errorText, { color: theme.colors.textPrimary }]}>
            Pickup not found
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
          Pickup Details
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Status Card */}
        <View style={[styles.statusCard, { backgroundColor: theme.colors.surface }]}>
          <View style={styles.statusHeader}>
            <Icon 
              name={getStatusIcon(pickup.status)} 
              size={24} 
              color={getStatusColor(pickup.status)} 
            />
            <Text style={[styles.statusText, { color: getStatusColor(pickup.status) }]}>
              {pickup.status.replace('_', ' ')}
            </Text>
          </View>
          <Text style={[styles.statusDescription, { color: theme.colors.textSecondary }]}>
            Assigned on {formatDate(pickup.assignedAt)} at {formatTime(pickup.assignedAt)}
          </Text>
        </View>

        {/* Donation Details */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Donation Details
          </Text>
          
          <View style={styles.infoRow}>
            <Icon name="package-variant" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
              {pickup.claim.donation.title}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Icon name="scale" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
              {pickup.claim.confirmedQuantity || pickup.claim.requestedQuantity} lbs
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Icon name="map-marker" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                            {pickup.claim.donation.address ?
                `${pickup.claim.donation.address.street}, ${pickup.claim.donation.address.city}` :
                'Location not specified'
              }
            </Text>
          </View>
        </View>

        {/* Volunteer Details */}
        {pickup.volunteer && (
          <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Volunteer Details
            </Text>
            
            <View style={styles.infoRow}>
              <Icon name="account" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                {pickup.volunteer.profile?.firstName} {pickup.volunteer.profile?.lastName}
              </Text>
            </View>
            
            <View style={styles.infoRow}>
              <Icon name="star" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Rating: 4.8 (12 reviews)
              </Text>
            </View>
          </View>
        )}

        {/* Route Information */}
        <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Route Information
          </Text>
          
          {pickup.estimatedDistance && (
            <View style={styles.infoRow}>
              <Icon name="map-marker-distance" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Distance: {pickup.estimatedDistance.toFixed(1)} km
              </Text>
            </View>
          )}
          
          {pickup.estimatedDuration && (
            <View style={styles.infoRow}>
              <Icon name="clock" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Estimated Time: {pickup.estimatedDuration} minutes
              </Text>
            </View>
          )}
          
          {pickup.compensation && (
            <View style={styles.infoRow}>
              <Icon name="currency-usd" size={16} color={theme.colors.textSecondary} />
              <Text style={[styles.infoText, { color: theme.colors.textSecondary }]}>
                Compensation: ${pickup.compensation} ({pickup.compensationType})
              </Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        {renderActionButtons()}

        {/* Pickup Logs */}
        {logs.length > 0 && (
          <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Pickup Logs
            </Text>
            
            {logs.map((log, index) => (
              <View key={index} style={styles.logItem}>
                <View style={styles.logHeader}>
                  <Icon name="history" size={16} color={theme.colors.textSecondary} />
                  <Text style={[styles.logTime, { color: theme.colors.textSecondary }]}>
                    {formatDate(log.verifiedAt)} at {formatTime(log.verifiedAt)}
                  </Text>
                </View>
                {log.notes && (
                  <Text style={[styles.logNotes, { color: theme.colors.textSecondary }]}>
                    {log.notes}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
  statusCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  statusDescription: {
    fontSize: 14,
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
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    marginLeft: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  logItem: {
    marginBottom: 16,
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  logTime: {
    fontSize: 12,
    marginLeft: 8,
  },
  logNotes: {
    fontSize: 14,
    marginLeft: 24,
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
});

export default PickupDetailsScreen; 