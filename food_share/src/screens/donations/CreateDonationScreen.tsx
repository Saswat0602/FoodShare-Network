import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator, TouchableOpacity, Modal } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import Header from '../../components/common/Header';
import FormInput from '../../components/common/FormInput';
import ActionButton from '../../components/common/ActionButton';
import styles from './DonationFormScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { DonationsStackNavigationProp, DonationsStackRouteProp } from '../../types/navigation';
import { Donation, CreateDonationData, UpdateDonationData } from '../../types/donations';
import { useRoute } from '@react-navigation/native';
import { logger } from '../../utils/logger';

interface CreateDonationScreenProps {
  navigation: DonationsStackNavigationProp;
}

const CreateDonationScreen: React.FC<CreateDonationScreenProps> = ({ navigation }) => {
  const { theme } = useTheme();
  const route = useRoute<DonationsStackRouteProp<'CreateDonation' | 'EditDonation'>>();
  const { createDonation, updateDonation, getDonationById, loading } = useDonations();
  
  const isEditing = route.name === 'EditDonation';
  const donationId = route.params?.donationId;
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    unit: '',
    category: '',
    expiryDate: '',
    allergens: [] as string[],
    dietaryInfo: [] as string[],
    pickupInstructions: '',
    isFree: true,
    price: '',
    currency: 'INR',
    addressId: '', // Required by backend
    availableFrom: new Date().toISOString(),
    availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    urgency: 'MEDIUM' as string,
  });

  // Indian food categories with icons (matching backend enum)
  const categories = [
    { value: 'GRAINS_CEREALS', label: 'Grains & Cereals', icon: 'grain', iconType: 'community' },
    { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables', icon: 'food-apple', iconType: 'community' },
    { value: 'DAIRY_PRODUCTS', label: 'Dairy Products', icon: 'cup-water', iconType: 'community' },
    { value: 'MEAT_SEAFOOD', label: 'Meat & Seafood', icon: 'food-steak', iconType: 'community' },
    { value: 'BAKERY_ITEMS', label: 'Bakery Items', icon: 'cake-variant', iconType: 'community' },
    { value: 'PREPARED_MEALS', label: 'Prepared Meals', icon: 'food-variant', iconType: 'community' },
    { value: 'PACKAGED_FOODS', label: 'Packaged Foods', icon: 'package-variant', iconType: 'community' },
    { value: 'BEVERAGES', label: 'Beverages', icon: 'coffee', iconType: 'community' },
    { value: 'FROZEN_FOODS', label: 'Frozen Foods', icon: 'snowflake', iconType: 'community' },
    { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices', icon: 'spice', iconType: 'community' },
    { value: 'OTHER', label: 'Other', icon: 'dots-horizontal', iconType: 'community' },
  ];

  // Indian units
  const units = [
    'kg', 'grams', 'liters', 'pieces', 'packets', 'boxes', 'bottles', 'cans', 'dozens'
  ];

  // Currency options
  const currencies = [
    { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
  ];

  const [showCurrencyModal, setShowCurrencyModal] = useState(false);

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
              expiryDate: donation.expiryDate || '',
              allergens: donation.allergens || [],
              dietaryInfo: donation.dietaryInfo || [],
              pickupInstructions: donation.pickupInstructions || '',
              isFree: donation.isFree ?? true,
              price: donation.price?.toString() || '',
              currency: donation.currency || 'INR',
              addressId: donation.pickupAddress?.id || '',
              availableFrom: new Date().toISOString(),
              availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
              urgency: (donation.urgency || 'MEDIUM') as string,
            });
          }
        } catch (error) {
          logger.error('Error loading donation for editing:', error);
          Alert.alert('Error', 'Failed to load donation data for editing');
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
      Alert.alert('Error', 'Please fill in all required fields (Title, Description, Quantity, Unit, Category)');
      return;
    }

    if (isNaN(Number(formData.quantity)) || Number(formData.quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    if (!formData.isFree && (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) <= 0)) {
      Alert.alert('Error', 'Please enter a valid price for paid donations');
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
          expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : undefined,
          allergens: formData.allergens,
          dietaryInfo: formData.dietaryInfo,
          pickupInstructions: formData.pickupInstructions,
          isFree: formData.isFree,
          price: formData.price ? Number(formData.price) : undefined,
          currency: formData.currency,
          availableFrom: formData.availableFrom,
          availableUntil: formData.availableUntil,
          urgency: formData.urgency,
        };

        logger.debug('📤 Updating donation data:', updateData);
        const result = await updateDonation(donationId, updateData);
        logger.debug('✅ Donation updated successfully:', result);
        
        Alert.alert('Success', 'Donation updated successfully!', [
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
          expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : undefined,
          allergens: formData.allergens,
          dietaryInfo: formData.dietaryInfo,
          pickupInstructions: formData.pickupInstructions,
          isFree: formData.isFree,
          price: formData.price ? Number(formData.price) : undefined,
          currency: formData.currency,
          availableFrom: formData.availableFrom,
          availableUntil: formData.availableUntil,
          urgency: formData.urgency,
        };

        logger.debug('📤 Sending donation data to API:', donationData);
        const result = await createDonation(donationData);
        logger.debug('✅ Donation created successfully:', result);
        
        Alert.alert('Success', 'Donation created successfully!', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error: unknown) {
      logger.error(`❌ Error ${isEditing ? 'updating' : 'creating'} donation:`, error, 'CreateDonationScreen');
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      Alert.alert('Error', `Failed to ${isEditing ? 'update' : 'create'} donation: ${errorMessage}`);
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
        <View style={styles.formSection}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textPrimary }]}>
            Donation Details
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
              <FormInput
                placeholder="Unit *"
                value={formData.unit}
                onChangeText={(text: string) => setFormData({...formData, unit: text})}
                icon="tag"
                iconColor={theme.colors.primary}
              />
              <Text style={[styles.helperText, { color: theme.colors.textSecondary }]}>
                Common: kg, grams, liters, pieces, packets
              </Text>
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

          <FormInput
            placeholder="Expiry Date (optional)"
            value={formData.expiryDate}
            onChangeText={(text: string) => setFormData({...formData, expiryDate: text})}
            icon="calendar"
            iconColor={theme.colors.primary}
          />

          <FormInput
            placeholder="Pickup Instructions"
            value={formData.pickupInstructions}
            onChangeText={(text: string) => setFormData({...formData, pickupInstructions: text})}
            icon="directions"
            iconColor={theme.colors.primary}
            multiline
            numberOfLines={2}
          />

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
    </View>
  );
};

export default CreateDonationScreen; 