import React, { useState, useEffect, memo } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator, TouchableOpacity, Modal } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import { useAuth } from '../../hooks/useAuth';
import { useAddresses } from '../../hooks/useAddresses';
import Header from '../../components/common/Header';
import FormInput from '../../components/common/FormInput';
import ActionButton from '../../components/common/ActionButton';
import DatePicker from '../../components/common/DatePicker';
import styles from './DonationFormScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { DonationsStackNavigationProp, DonationsStackRouteProp } from '../../types/navigation';
import { Donation, CreateDonationData, UpdateDonationData } from '../../types/donations';
import { useRoute } from '@react-navigation/native';
import { logger } from '../../utils/logger';
import { 
  categories, 
  units, 
  currencies, 
  urgencyLevels, 
  defaultFormData, 
  validationMessages 
} from './DonationFormData';

interface DonationFormScreenProps {
  navigation: DonationsStackNavigationProp;
}

const DonationFormScreen: React.FC<DonationFormScreenProps> = memo(({ navigation }) => {
  const { theme } = useTheme();
  const { user } = useAuth();
  const { addresses, defaultAddress, isLoading: addressesLoading, fetchAddresses } = useAddresses();
  const route = useRoute<DonationsStackRouteProp<'CreateDonation' | 'EditDonation'>>();
  const { createDonation, updateDonation, getDonationById, loading } = useDonations();
  
  const isEditing = route.name === 'EditDonation';
  const donationId = route.params?.donationId;
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    unit: 'kg', // Default unit
    category: '',
    expiryDate: undefined as Date | undefined,
    allergens: [] as string[],
    dietaryInfo: [] as string[],
    pickupInstructions: '',
    isFree: true,
    price: '',
    currency: 'INR',
    addressId: '', // Will be set from user's default address
    availableFrom: new Date(), // Required by API - Date object
    availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now - Date object
    urgency: 'MEDIUM' as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL', // Required by API
  });

  const [showUnitModal, setShowUnitModal] = useState(false);


  const [showCurrencyModal, setShowCurrencyModal] = useState(false);

  // Load user addresses on component mount
  useEffect(() => {
    if (user && addresses.length === 0) {
      fetchAddresses();
    }
  }, [user, addresses.length, fetchAddresses]);

  // Set default address when addresses are loaded
  useEffect(() => {
    if (defaultAddress && !formData.addressId) {
      setFormData(prev => ({ ...prev, addressId: defaultAddress.id }));
    } else if (addresses.length > 0 && !formData.addressId) {
      // Fallback to first address if no default found
      setFormData(prev => ({ ...prev, addressId: addresses[0].id }));
    }
  }, [defaultAddress, addresses, formData.addressId]);

  // Load donation data for editing
  useEffect(() => {
    const loadDonationForEditing = async () => {
      if (isEditing && donationId) {
        try {
          logger.debug('Loading donation for editing:', donationId);
          const donation = await getDonationById(donationId);
          if (donation) {
            setFormData({
              title: donation.title || '',
              description: donation.description || '',
              quantity: donation.quantity?.toString() || '',
              unit: donation.unit || '',
              category: donation.category || '',
              expiryDate: donation.expiryDate ? new Date(donation.expiryDate) : undefined,
              allergens: donation.allergens || [],
              dietaryInfo: donation.dietaryInfo || [],
              pickupInstructions: donation.pickupInstructions || '',
              isFree: donation.isFree ?? true,
              price: donation.price?.toString() || '',
              currency: donation.currency || 'INR',
              addressId: donation.pickupAddress?.id || '',
              availableFrom: new Date(), // Default to current date for editing
              availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default to 7 days from now
              urgency: (donation.urgency as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL') || 'MEDIUM',
            });
          }
        } catch (error) {
          logger.error('Error loading donation for editing:', error);
          Alert.alert('Error', validationMessages.loadDonationError);
        }
      }
    };

    loadDonationForEditing();
  }, [isEditing, donationId, getDonationById]);

  const handleSubmit = async () => {
    logger.debug('🚀 Starting donation', isEditing ? 'update' : 'creation', '...');
    logger.debug('📝 Form data:', formData);
    
    // Validate form data
    if (!formData.title || !formData.description || !formData.quantity || !formData.unit || !formData.category) {
      Alert.alert('Error', validationMessages.requiredFields);
      return;
    }

    if (isNaN(Number(formData.quantity)) || Number(formData.quantity) <= 0) {
      Alert.alert('Error', validationMessages.invalidQuantity);
      return;
    }

    if (!formData.isFree && (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) <= 0)) {
      Alert.alert('Error', validationMessages.invalidPrice);
      return;
    }

    try {
      logger.debug('🔧 Preparing donation data...');
      
      if (isEditing && donationId) {
        // Update existing donation
        const updateData: UpdateDonationData = {
          title: formData.title,
          description: formData.description,
          quantity: Number(formData.quantity),
          unit: formData.unit,
          category: formData.category,
          expiryDate: formData.expiryDate?.toISOString(),
          allergens: formData.allergens,
          dietaryInfo: formData.dietaryInfo,
          pickupInstructions: formData.pickupInstructions,
          isFree: formData.isFree,
          price: formData.price ? Number(formData.price) : undefined,
          currency: formData.currency,
        };

        logger.debug('📤 Updating donation data:', updateData);
        const result = await updateDonation(donationId, updateData);
        logger.debug('✅ Donation updated successfully:', result);
        
        Alert.alert('Success', validationMessages.donationUpdated, [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else {
        // Create new donation
        const donationData: CreateDonationData = {
          title: formData.title,
          description: formData.description,
          quantity: Number(formData.quantity),
          unit: formData.unit,
          category: formData.category,
          expiryDate: formData.expiryDate?.toISOString(),
          allergens: formData.allergens,
          dietaryInfo: formData.dietaryInfo,
          pickupInstructions: formData.pickupInstructions,
          isFree: formData.isFree,
          price: formData.price ? Number(formData.price) : undefined,
          currency: formData.currency,
          availableFrom: formData.availableFrom.toISOString(), // Convert Date to ISO string
          availableUntil: formData.availableUntil.toISOString(), // Convert Date to ISO string
          urgency: formData.urgency,
          addressId: formData.addressId, // Use the actual addressId from user's addresses
        };

        logger.debug('📤 Sending donation data to API:', donationData);
        const result = await createDonation(donationData);
        logger.debug('✅ Donation created successfully:', result);
        
        Alert.alert('Success', validationMessages.donationCreated, [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error: unknown) {
      logger.error(`❌ Error ${isEditing ? 'updating' : 'creating'} donation:`, error, 'DonationFormScreen');
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      Alert.alert('Error', `${isEditing ? validationMessages.donationUpdateError : validationMessages.donationCreateError}: ${errorMessage}`);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>  
      <Header 
        title={isEditing ? "Edit Donation" : "Create Donation"}
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        {/* Address Selection */}
        <View style={styles.formSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Pickup Location
          </Text>
          
          {addressesLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
                Loading addresses...
              </Text>
            </View>
          ) : addresses.length > 0 ? (
            <View style={styles.addressList}>
              {addresses.map((address) => (
                <TouchableOpacity
                  key={address.id}
                  style={[
                    styles.addressItem,
                    { 
                      borderColor: formData.addressId === address.id ? theme.colors.primary : theme.colors.border,
                      backgroundColor: formData.addressId === address.id ? theme.colors.primary + '10' : theme.colors.surface
                    }
                  ]}
                  onPress={() => setFormData({...formData, addressId: address.id})}
                >
                  <View style={styles.addressContent}>
                    <View style={styles.addressHeader}>
                      <Text style={[styles.addressLabel, { color: theme.colors.primary }]}>
                        {address.label || address.type || 'Address'}
                      </Text>
                      {address.isDefault && (
                        <View style={[styles.defaultBadge, { backgroundColor: theme.colors.primary }]}>
                          <Text style={styles.defaultBadgeText}>Default</Text>
                        </View>
                      )}
                    </View>
                    <Text style={[styles.addressStreet, { color: theme.colors.textPrimary }]}>
                      {address.street}
                    </Text>
                    <Text style={[styles.addressDetails, { color: theme.colors.textSecondary }]}>
                      {address.city}, {address.state} {address.postalCode}
                    </Text>
                  </View>
                  <View style={styles.addressActions}>
                    {address.isDefault && formData.addressId !== address.id && (
                      <View style={[styles.defaultIndicator, { backgroundColor: theme.colors.primary + '20' }]}>
                        <Text style={[styles.defaultIndicatorText, { color: theme.colors.primary }]}>
                          Default
                        </Text>
                      </View>
                    )}
                    {formData.addressId === address.id && (
                      <MaterialIcons name="check-circle" size={20} color={theme.colors.primary} />
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <View style={styles.noAddressContainer}>
              <Text style={[styles.noAddressText, { color: theme.colors.textSecondary }]}>
                No addresses found. Please add an address in your profile.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.formSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Food Details
          </Text>
          
          <FormInput
            placeholder="Donation Title *"
            value={formData.title}
            onChangeText={(text: string) => setFormData({...formData, title: text})}
            icon="food"
            iconColor={theme.colors.primary}
          />

          <FormInput
            placeholder="Description *"
            value={formData.description}
            onChangeText={(text: string) => setFormData({...formData, description: text})}
            icon="text"
            iconColor={theme.colors.primary}
            multiline
            numberOfLines={3}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <FormInput
                placeholder="Quantity *"
                value={formData.quantity}
                onChangeText={(text: string) => setFormData({...formData, quantity: text})}
                icon="scale"
                iconColor={theme.colors.primary}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <TouchableOpacity
                style={[styles.unitSelector, { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }]}
                onPress={() => setShowUnitModal(true)}
              >
                <Text style={[styles.unitText, { color: theme.colors.textPrimary }]}>
                  {units.find(u => u.value === formData.unit)?.label || 'Select Unit'}
                </Text>
                <MaterialIcons name="arrow-drop-down" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Category Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Category *
            </Text>
            <View style={styles.categoryGrid}>
              {categories.map((cat, index) => (
                <TouchableOpacity
                  key={`${cat.value}-${index}`}
                  style={[
                    styles.categoryItem,
                    formData.category === cat.value && { backgroundColor: theme.colors.primary + '20', borderColor: theme.colors.primary }
                  ]}
                  onPress={() => setFormData({...formData, category: cat.value})}
                >
                  {cat.iconType === 'community' ? (
                    <MaterialCommunityIcons 
                      name={cat.icon} 
                      size={24} 
                      color={formData.category === cat.value ? theme.colors.primary : theme.colors.textSecondary} 
                    />
                  ) : (
                    <MaterialIcons 
                      name={cat.icon} 
                      size={24} 
                      color={formData.category === cat.value ? theme.colors.primary : theme.colors.textSecondary} 
                    />
                  )}
                  <Text style={[
                    styles.categoryLabel,
                    { color: formData.category === cat.value ? theme.colors.primary : theme.colors.textSecondary }
                  ]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Expiry Date (optional)
            </Text>
            <DatePicker
              value={formData.expiryDate}
              onChange={(date) => setFormData({...formData, expiryDate: date})}
              placeholder="Select expiry date"
              minimumDate={new Date()} // Can't select past dates
              mode="date"
            />
          </View>

          <FormInput
            placeholder="Pickup Instructions"
            value={formData.pickupInstructions}
            onChangeText={(text: string) => setFormData({...formData, pickupInstructions: text})}
            icon="directions"
            iconColor={theme.colors.primary}
            multiline
            numberOfLines={2}
          />

          {/* Urgency Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Urgency Level *
            </Text>
            <View style={styles.urgencyGrid}>
              {urgencyLevels.map((level) => (
                <TouchableOpacity
                  key={level.value}
                  style={[
                    styles.urgencyItem,
                    formData.urgency === level.value && { 
                      backgroundColor: level.color + '20', 
                      borderColor: level.color 
                    }
                  ]}
                  onPress={() => setFormData({...formData, urgency: level.value as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'})}
                >
                  <View style={[styles.urgencyIndicator, { backgroundColor: level.color }]} />
                  <Text style={[
                    styles.urgencyLabel,
                    { color: formData.urgency === level.value ? level.color : theme.colors.textSecondary }
                  ]}>
                    {level.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Availability Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Availability
            </Text>
            
            <View style={styles.row}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={[styles.fieldLabel, { color: theme.colors.textPrimary }]}>
                  Available From *
                </Text>
                <DatePicker
                  value={formData.availableFrom}
                  onChange={(date) => setFormData({...formData, availableFrom: date || new Date()})}
                  placeholder="Select start date"
                  minimumDate={new Date()}
                  mode="date"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 8 }}>
                <Text style={[styles.fieldLabel, { color: theme.colors.textPrimary }]}>
                  Available Until *
                </Text>
                <DatePicker
                  value={formData.availableUntil}
                  onChange={(date) => setFormData({...formData, availableUntil: date || new Date()})}
                  placeholder="Select end date"
                  minimumDate={formData.availableFrom}
                  mode="date"
                />
              </View>
            </View>
          </View>

          {/* Pricing Section */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
              Pricing
            </Text>
            
            {/* Free/Paid Toggle */}
            <View style={styles.toggleContainer}>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  formData.isFree && { backgroundColor: theme.colors.primary }
                ]}
                onPress={() => setFormData({...formData, isFree: true, price: ''})}
              >
                <Text style={[
                  styles.toggleText,
                  { color: formData.isFree ? '#fff' : theme.colors.textSecondary }
                ]}>
                  Free
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  !formData.isFree && { backgroundColor: theme.colors.primary }
                ]}
                onPress={() => setFormData({...formData, isFree: false})}
              >
                <Text style={[
                  styles.toggleText,
                  { color: !formData.isFree ? '#fff' : theme.colors.textSecondary }
                ]}>
                  Paid
                </Text>
              </TouchableOpacity>
            </View>

            {/* Price Input (only if not free) */}
            {!formData.isFree && (
              <View style={styles.row}>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <FormInput
                    placeholder="Price"
                    value={formData.price}
                    onChangeText={(text: string) => setFormData({...formData, price: text})}
                    icon="currency-inr"
                    iconColor={theme.colors.primary}
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <TouchableOpacity
                    style={[styles.currencySelector, { borderColor: theme.colors.border }]}
                    onPress={() => setShowCurrencyModal(true)}
                  >
                    <MaterialIcons name="currency-exchange" size={20} color={theme.colors.primary} />
                    <Text style={[styles.currencyText, { color: theme.colors.textPrimary }]}>
                      {currencies.find(c => c.code === formData.currency)?.symbol || '₹'} {formData.currency}
                    </Text>
                    <MaterialIcons name="arrow-drop-down" size={24} color={theme.colors.textSecondary} />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>
        </View>

        <ActionButton
                      title={loading ? (isEditing ? "Updating..." : "Creating...") : (isEditing ? "Update Donation" : "Create Donation")}
          onPress={handleSubmit}
          icon={loading ? undefined : "plus"}
          variant="primary"
          size="large"
          disabled={loading}
          loading={loading}
        />
      </ScrollView>

      {/* Currency Selection Modal */}
      <Modal
        visible={showCurrencyModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCurrencyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.textPrimary }]}>
                Select Currency
              </Text>
              <TouchableOpacity onPress={() => setShowCurrencyModal(false)}>
                <MaterialIcons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.currencyList}>
              {currencies.map((currency) => (
                <TouchableOpacity
                  key={currency.code}
                  style={[
                    styles.currencyItem,
                    formData.currency === currency.code && { backgroundColor: theme.colors.primary + '20' }
                  ]}
                  onPress={() => {
                    setFormData({...formData, currency: currency.code});
                    setShowCurrencyModal(false);
                  }}
                >
                  <Text style={[styles.currencySymbol, { color: theme.colors.primary }]}>
                    {currency.symbol}
                  </Text>
                  <View style={styles.currencyInfo}>
                    <Text style={[styles.currencyCode, { color: theme.colors.textPrimary }]}>
                      {currency.code}
                    </Text>
                    <Text style={[styles.currencyName, { color: theme.colors.textSecondary }]}>
                      {currency.name}
                    </Text>
                  </View>
                  {formData.currency === currency.code && (
                    <MaterialIcons name="check" size={20} color={theme.colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Unit Selection Modal */}
      <Modal
        visible={showUnitModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowUnitModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.textPrimary }]}>
                Select Unit
              </Text>
              <TouchableOpacity onPress={() => setShowUnitModal(false)}>
                <MaterialIcons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.unitList}>
              {units.map((unit) => (
                <TouchableOpacity
                  key={unit.value}
                  style={[
                    styles.unitItem,
                    formData.unit === unit.value && { backgroundColor: theme.colors.primary + '20' }
                  ]}
                  onPress={() => {
                    setFormData({...formData, unit: unit.value});
                    setShowUnitModal(false);
                  }}
                >
                  <View style={styles.unitInfo}>
                    <Text style={[styles.unitLabel, { color: theme.colors.textPrimary }]}>
                      {unit.label}
                    </Text>
                    <Text style={[styles.unitDescription, { color: theme.colors.textSecondary }]}>
                      {unit.description}
                    </Text>
                  </View>
                  {formData.unit === unit.value && (
                    <MaterialIcons name="check" size={20} color={theme.colors.primary} />
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
});

DonationFormScreen.displayName = 'DonationFormScreen';

export default DonationFormScreen; 