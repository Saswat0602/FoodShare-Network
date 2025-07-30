import React from 'react';
import { View, Text, TextInput, Button } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import Header from '../../components/common/Header';
import styles from './CreateDonationScreenStyles';

const CreateDonationScreen: React.FC<any> = ({ navigation }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background, flex: 1 }]}>  
      <Header 
        title="Create Donation"
        showBackButton
        onBackPress={() => navigation.goBack()}
      />
      <TextInput style={styles.input} placeholder="Title" />
      <TextInput style={styles.input} placeholder="Description" />
      <TextInput style={styles.input} placeholder="Quantity" keyboardType="numeric" />
      <TextInput style={styles.input} placeholder="Unit (e.g. lbs, cans)" />
      <Button title="Submit" onPress={() => {}} color={theme.colors.primary} />
    </View>
  );
};

export default CreateDonationScreen; 