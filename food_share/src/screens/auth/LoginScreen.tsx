import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { LoginScreenStyles } from './LoginScreenStyles';
import { useAuth } from '../../hooks/useAuth';

// Import custom components
import AuthHeader from '../../components/auth/AuthHeader';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import AuthFooter from '../../components/auth/AuthFooter';

const LoginScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { login, googleLogin, loading, error, clearError } = useAuth();
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Clear errors on mount
  useEffect(() => {
    clearError();
  }, [clearError]);

  // Validation
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle login with real API
  const handleLogin = async () => {
    if (!validateForm()) {
      return;
    }

    clearError();
    
    const success = await login({ email, password });
    
    if (success) {
      // Navigate to main app
      navigation.navigate('Main' as never);
    } else {
      // Error is handled by the hook and displayed below
      Alert.alert('Login Failed', error || 'Please check your credentials and try again.');
    }
  };

  // Handle Google login
  const handleGoogleLogin = async () => {
    try {
      clearError();
      const success = await googleLogin();
      if (success) {
        navigation.navigate('Main' as never);
      } else {
        Alert.alert(
          'Google Sign-In Failed', 
          error || 'Unable to sign in with Google. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (err: any) {
      console.error('Google login error:', err);
      Alert.alert(
        'Google Sign-In Error',
        err.message || 'An unexpected error occurred. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <View style={[
      LoginScreenStyles.container, 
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
          contentContainerStyle={LoginScreenStyles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <AuthHeader
            title="Welcome Back"
            subtitle="Sign in to continue sharing and receiving food"
            showLogo={true}
          />

          <View style={LoginScreenStyles.formContainer}>
            <AuthInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email address"
              keyboardType="email-address"
              leftIcon="email"
              error={errors.email}
      />

            <AuthInput
              label="Password"
        value={password}
        onChangeText={setPassword}
              placeholder="Enter your password"
              secureTextEntry={true}
              leftIcon="lock"
              error={errors.password}
      />

      <TouchableOpacity
              style={LoginScreenStyles.forgotPasswordContainer}
              onPress={() => navigation.navigate('ForgotPassword' as never)}
      >
              <Text style={[LoginScreenStyles.forgotPasswordText, { color: theme.colors.primary }]}>
                Forgot Password?
              </Text>
      </TouchableOpacity>

            <View style={LoginScreenStyles.buttonContainer}>
              <AuthButton
                title="Sign In"
                onPress={handleLogin}
                loading={loading}
                size="large"
                icon="login"
              />
            </View>

            <View style={LoginScreenStyles.dividerContainer}>
              <View style={[LoginScreenStyles.divider, { backgroundColor: theme.colors.border }]} />
              <Text style={[LoginScreenStyles.dividerText, { color: theme.colors.textSecondary }]}>
                or continue with
              </Text>
              <View style={[LoginScreenStyles.divider, { backgroundColor: theme.colors.border }]} />
            </View>

            <View style={LoginScreenStyles.socialButtonsContainer}>
              <AuthButton
                title="Continue with Google"
                onPress={handleGoogleLogin}
                loading={loading}
                variant="outline"
                size="large"
                icon="google"
                iconPosition="left"
                style={LoginScreenStyles.socialButton}
              />
            </View>
          </View>
        </ScrollView>

        <View style={LoginScreenStyles.footerContainer}>
          <AuthFooter
            text="Don't have an account?"
            linkText="Sign Up"
            onLinkPress={() => navigation.navigate('Register' as never)}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default LoginScreen; 