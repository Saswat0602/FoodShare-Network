import React, { useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Header from '../../components/common/Header';
import FormInput from '../../components/common/FormInput';
import ActionButton from '../../components/common/ActionButton';
import styles from './CreateDonationScreenStyles';

const CreateDonationScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    quantity: '',
    unit: '',
    category: '',
    expiryDate: '',
  });

  const handleSubmit = () => {
    // Handle form submission
    console.log('Form data:', formData);
    navigation.goBack();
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
            placeholder="Donation Title"
            value={formData.title}
            onChangeText={(text: string) => setFormData({...formData, title: text})}
            icon="food"
            iconColor="#2E7D32"
          />

          <FormInput
            placeholder="Description"
            value={formData.description}
            onChangeText={(text: string) => setFormData({...formData, description: text})}
            icon="text"
            iconColor="#2E7D32"
            multiline
            numberOfLines={3}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <FormInput
                placeholder="Quantity"
                value={formData.quantity}
                onChangeText={(text: string) => setFormData({...formData, quantity: text})}
                icon="scale"
                iconColor="#2E7D32"
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <FormInput
                placeholder="Unit (lbs, cans)"
                value={formData.unit}
                onChangeText={(text: string) => setFormData({...formData, unit: text})}
                icon="tag"
                iconColor="#2E7D32"
              />
            </View>
          </View>

          <FormInput
            placeholder="Expiry Date (optional)"
            value={formData.expiryDate}
            onChangeText={(text: string) => setFormData({...formData, expiryDate: text})}
            icon="calendar"
            iconColor="#2E7D32"
          />
        </View>

        <ActionButton
          title="Create Donation"
          onPress={handleSubmit}
          icon="plus"
          variant="primary"
          size="large"
        />
      </ScrollView>
    </View>
  );
};

export default CreateDonationScreen; 