import React, { useState } from 'react';

import { logger } from '../../utils/logger';
import {  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { ForgotPasswordScreenStyles } from './ForgotPasswordScreenStyles';

// Import custom components
import AuthHeader from '../../components/auth/AuthHeader';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import AuthFooter from '../../components/auth/AuthFooter';

const ForgotPasswordScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  
  // Form state
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Validation
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle password reset
  const handleResetPassword = async () => {
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Show success state
      setEmailSent(true);
    } catch (error) {
      logger.error('Password reset error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle resend email
  const handleResendEmail = async () => {
    setLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success message
      logger.debug('Resend email successful');
    } catch (error) {
      logger.error('Resend email error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <View style={[
        ForgotPasswordScreenStyles.container, 
        { 
          backgroundColor: theme.colors.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        }
      ]}>
        <ScrollView
          contentContainerStyle={ForgotPasswordScreenStyles.content}
          showsVerticalScrollIndicator={false}
        >
          <AuthHeader
            title="Check Your Email"
            subtitle={`We've sent a password reset link to\n${email}`}
            showLogo={false}
          />

          <View style={ForgotPasswordScreenStyles.descriptionContainer}>
            <Text style={[ForgotPasswordScreenStyles.descriptionText, { color: theme.colors.textSecondary }]}>
              Click the link in the email to reset your password. If you don't see the email, check your spam folder.
            </Text>
          </View>

          <View style={ForgotPasswordScreenStyles.buttonContainer}>
            <AuthButton
              title="Resend Email"
              onPress={handleResendEmail}
              loading={loading}
              variant="outline"
              icon="email"
            />
          </View>

          <View style={ForgotPasswordScreenStyles.backToLoginContainer}>
            <AuthFooter
              text="Remember your password?"
              linkText="Back to Sign In"
              onLinkPress={() => navigation.navigate('Login' as never)}
            />
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={[
      ForgotPasswordScreenStyles.container, 
      { 
        backgroundColor: theme.colors.background,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }
    ]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={ForgotPasswordScreenStyles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <AuthHeader
            title="Forgot Password"
            subtitle="Enter your email to receive a password reset link"
            showLogo={true}
          />

          <View style={ForgotPasswordScreenStyles.descriptionContainer}>
            <Text style={[ForgotPasswordScreenStyles.descriptionText, { color: theme.colors.textSecondary }]}>
              Don't worry! It happens to the best of us. Enter your email address and we'll send you a link to reset your password.
      </Text>
          </View>

          <View style={ForgotPasswordScreenStyles.formContainer}>
            <AuthInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email address"
              keyboardType="email-address"
              leftIcon="email"
              error={errors.email}
            />

            <View style={ForgotPasswordScreenStyles.buttonContainer}>
              <AuthButton
                title="Send Reset Link"
                onPress={handleResetPassword}
                loading={loading}
                size="large"
                icon="send"
              />
            </View>
          </View>

          <View style={ForgotPasswordScreenStyles.backToLoginContainer}>
            <AuthFooter
              text="Remember your password?"
              linkText="Back to Sign In"
              onLinkPress={() => navigation.navigate('Login' as never)}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default ForgotPasswordScreen; 