import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useDonations } from '../../hooks/useDonations';
import Header from '../../components/common/Header';
import FormInput from '../../components/common/FormInput';
import ActionButton from '../../components/common/ActionButton';
import styles from './CreateDonationScreenStyles';
import { FoodCategory } from '../../types/donations';

const CreateDonationScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const { createDonation, loading } = useDonations();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    unit: '',
    category: '' as FoodCategory,
    expiryDate: '',
    allergens: [] as string[],
    dietaryInfo: [] as string[],
    pickupInstructions: '',
    isFree: true,
    price: '',
    currency: 'USD',
  });

  const handleSubmit = async () => {
    // Validate form data
    if (!formData.title || !formData.description || !formData.quantity || !formData.unit) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (isNaN(Number(formData.quantity)) || Number(formData.quantity) <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    try {
      const donationData = {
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
      };

      await createDonation(donationData);
      Alert.alert('Success', 'Donation created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to create donation');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>  
      <Header 
        title="Create Donation"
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
                placeholder="Unit (lbs, cans) *"
                value={formData.unit}
                onChangeText={(text: string) => setFormData({...formData, unit: text})}
                icon="tag"
                iconColor={theme.colors.primary}
              />
            </View>
          </View>

          <FormInput
            placeholder="Category"
            value={formData.category}
            onChangeText={(text: string) => setFormData({...formData, category: text as FoodCategory})}
            icon="category"
            iconColor={theme.colors.primary}
          />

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
            icon="location"
            iconColor={theme.colors.primary}
            multiline
            numberOfLines={2}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <FormInput
                placeholder="Price (optional)"
                value={formData.price}
                onChangeText={(text: string) => setFormData({...formData, price: text})}
                icon="currency-usd"
                iconColor={theme.colors.primary}
                keyboardType="numeric"
                editable={!formData.isFree}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <FormInput
                placeholder="Currency"
                value={formData.currency}
                onChangeText={(text: string) => setFormData({...formData, currency: text})}
                icon="currency-usd"
                iconColor={theme.colors.primary}
                editable={!formData.isFree}
              />
            </View>
          </View>
        </View>

        <ActionButton
          title={loading ? "Creating..." : "Create Donation"}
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

export default CreateDonationScreen; 