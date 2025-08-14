import React, { useState } from 'react';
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
import { useDispatch } from 'react-redux';
import { setUser } from '../../redux/slices/authSlice';
import { useNavigation } from '@react-navigation/native';
import { AppDispatch } from '../../redux/store';
import { RegisterScreenStyles } from './RegisterScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { mapFrontendToBackendRole, FrontendRole } from '../../types/auth';

// Import custom components
import AuthHeader from '../../components/auth/AuthHeader';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import AuthFooter from '../../components/auth/AuthFooter';
import RoleSelectionCard from '../../components/auth/RoleSelectionCard';
import { useAuth } from '../../hooks/useAuth';

const RegisterScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation();
  const { googleLogin, loading: authLoading, error: authError, clearError } = useAuth();
  
  // Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<FrontendRole | null>(null);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Validation
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!selectedRole) {
      newErrors.role = 'Please select a role';
    }

    if (!acceptedTerms) {
      newErrors.terms = 'Please accept the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle registration
  const handleRegister = async () => {
    if (!validateForm()) return;

    setLoading(true);
    
    try {
      // Convert frontend role to backend role
      const backendRole = selectedRole ? mapFrontendToBackendRole(selectedRole) : 'DONOR';
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      dispatch(setUser({
        id: '1',
        fullName: fullName,
        email: email,
        phone: phone,
        role: backendRole,
        profilePhoto: undefined,
        address: {
          street: '123 Main St',
          city: 'Sample City',
          state: 'Sample State',
          zipCode: '12345',
          country: 'Sample Country',
          latitude: 0,
          longitude: 0,
        },
        organizationName: undefined,
        rating: 5,
        reviewCount: 0,
        isVerified: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle Google registration
  const handleGoogleRegister = async () => {
    try {
      clearError();
      const success = await googleLogin();
      if (success) {
        navigation.navigate('Main' as never);
      } else {
        Alert.alert(
          'Google Sign-Up Failed', 
          authError || 'Unable to sign up with Google. Please try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (err: any) {
      console.error('Google registration error:', err);
      Alert.alert(
        'Google Sign-Up Error',
        err.message || 'An unexpected error occurred. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <View style={[
      RegisterScreenStyles.container, 
      { 
        backgroundColor: theme.colors.background,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }
    ]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={RegisterScreenStyles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={true}
          alwaysBounceVertical={false}
        >
          <AuthHeader
            title="Create Account"
            subtitle="Join the FoodShare Network to make a difference"
            showLogo={true}
          />

          <View style={RegisterScreenStyles.formContainer}>
            <AuthInput
              label="Full Name"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter your full name"
              leftIcon="person"
              autoCapitalize="words"
              error={errors.fullName}
            />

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
              label="Phone Number"
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              leftIcon="phone"
              error={errors.phone}
            />

            <AuthInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Create a password"
              secureTextEntry={true}
              leftIcon="lock"
              error={errors.password}
            />

            <AuthInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm your password"
              secureTextEntry={true}
              leftIcon="lock"
              error={errors.confirmPassword}
            />

            <View style={RegisterScreenStyles.roleSelectionContainer}>
              <Text style={[RegisterScreenStyles.roleSelectionTitle, { color: theme.colors.textPrimary }]}>
                I want to be a:
              </Text>
              
              <RoleSelectionCard
                role="donor"
                isSelected={selectedRole === 'donor'}
                onPress={() => setSelectedRole('donor')}
              />
              
              <RoleSelectionCard
                role="recipient"
                isSelected={selectedRole === 'recipient'}
                onPress={() => setSelectedRole('recipient')}
              />
              
              <RoleSelectionCard
                role="both"
                isSelected={selectedRole === 'both'}
                onPress={() => setSelectedRole('both')}
              />
              
              {errors.role && (
                <Text style={{ color: theme.colors.error, fontSize: 12, marginTop: 4 }}>
                  {errors.role}
                </Text>
              )}
            </View>

            <View style={RegisterScreenStyles.termsContainer}>
              <TouchableOpacity
                style={RegisterScreenStyles.termsCheckbox}
                onPress={() => setAcceptedTerms(!acceptedTerms)}
              >
                <MaterialIcons
                  name={acceptedTerms ? 'check-box' : 'check-box-outline-blank'}
                  size={24}
                  color={acceptedTerms ? theme.colors.primary : theme.colors.textSecondary}
                />
              </TouchableOpacity>
              
              <Text style={[RegisterScreenStyles.termsText, { color: theme.colors.textSecondary }]}>
                I agree to the{' '}
                <Text style={[RegisterScreenStyles.termsLink, { color: theme.colors.primary }]}>
                  Terms of Service
                </Text>
                {' '}and{' '}
                <Text style={[RegisterScreenStyles.termsLink, { color: theme.colors.primary }]}>
                  Privacy Policy
                </Text>
              </Text>
            </View>
            
            {errors.terms && (
              <Text style={{ color: theme.colors.error, fontSize: 12, marginTop: 4 }}>
                {errors.terms}
              </Text>
            )}

            <View style={RegisterScreenStyles.buttonContainer}>
              <AuthButton
                title="Create Account"
                onPress={handleRegister}
                loading={loading}
                size="large"
                icon="person-add"
              />
            </View>

            <View style={RegisterScreenStyles.dividerContainer}>
              <View style={[RegisterScreenStyles.divider, { backgroundColor: theme.colors.border }]} />
              <Text style={[RegisterScreenStyles.dividerText, { color: theme.colors.textSecondary }]}>
                or continue with
              </Text>
              <View style={[RegisterScreenStyles.divider, { backgroundColor: theme.colors.border }]} />
            </View>

            <View style={RegisterScreenStyles.socialButtonsContainer}>
              <AuthButton
                title="Continue with Google"
                onPress={handleGoogleRegister}
                loading={authLoading}
                variant="outline"
                size="large"
                icon="google"
                iconPosition="left"
                style={RegisterScreenStyles.socialButton}
              />
            </View>
          </View>
        </ScrollView>

        <View style={RegisterScreenStyles.footerContainer}>
          <AuthFooter
            text="Already have an account?"
            linkText="Sign In"
            onLinkPress={() => navigation.navigate('Login' as never)}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default RegisterScreen; 