import React, { useState } from 'react';

import { logger } from '../../utils/logger';
import {  View,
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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/navigation';
import { RegisterScreenStyles } from './RegisterScreenStyles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { mapFrontendToBackendRole, FrontendRole, RegisterData } from '../../types/auth';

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
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const { register, googleLogin, loading: authLoading, error: authError, clearError } = useAuth();
  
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

    if (!email.trim()) {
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
    clearError();
    
    try {
      // Convert frontend role to backend role
      const backendRole = selectedRole ? mapFrontendToBackendRole(selectedRole) : 'DONOR';
      
      // Split full name into first and last name
      const nameParts = fullName.trim().split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';
      
      // Prepare registration data
      const registerData: RegisterData = {
        email: email.trim(),
        password,
        role: backendRole as 'DONOR' | 'RECIPIENT' | 'BOTH' | 'VOLUNTEER',
        userType: 'INDIVIDUAL', // Default to individual, can be enhanced later
        profile: {
          firstName,
          lastName,
          displayName: fullName.trim(),
          bio: '',
          organizationName: '',
          organizationLicense: '',
          taxId: '',
          website: '',
          contactPerson: '',
          contactPhone: phone.trim(),
          contactEmail: email.trim(),
          serviceRadius: 10,
          specializations: [],
          canReceiveDonations: backendRole === 'RECIPIENT' || backendRole === 'BOTH',
          canMakeDonations: backendRole === 'DONOR' || backendRole === 'BOTH',
          canVolunteer: backendRole === 'VOLUNTEER' || backendRole === 'BOTH',
          preferredDonationTypes: [],
          maxPickupDistance: 10,
          vehicleType: '',
          availabilitySchedule: {},
          isPublic: true,
          showEmail: false,
          showPhone: false,
          showAddress: false,
        },
        address: {
          type: 'HOME',
          label: 'Home',
          street: '',
          city: '',
          state: '',
          country: '',
          postalCode: '',
          latitude: 0,
          longitude: 0,
          landmark: '',
          instructions: '',
          isDefault: true,
        },
      };
      
      logger.debug('🔐 Registering user with data:', {
        ...registerData,
        password: '***',
      });
      
      const res = await register(registerData);
      // If backend marks user as not verified, navigate to OTP screen
      const createdUser = (res as any)?.payload?.user || (res as any)?.user;
      if (createdUser && createdUser.isVerified === false) {
        navigation.navigate('OTPVerification', { email: registerData.email });
        return;
      }
      
      // Check if registration was successful
      if (authLoading) {
        setTimeout(() => {
          if (!authError) {
            logger.debug('✅ Registration successful, navigating to Main');
            Alert.alert(
              'Registration Successful',
              'Your account has been created successfully!',
              [
                {
                  text: 'OK',
                  onPress: () => navigation.navigate('Main' as never),
                },
              ]
            );
          } else {
            logger.debug('❌ Registration failed');
            Alert.alert('Registration Failed', authError || 'Registration failed. Please try again.');
          }
        }, 100);
      }
    } catch (err: any) {
      logger.error('❌ Registration error:', err);
      Alert.alert('Registration Error', err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle Google registration
  const handleGoogleRegister = async () => {
    try {
      clearError();
      // For now, we'll use a mock Google login data
      // In a real app, you'd integrate with Google Sign-In SDK
      const googleData = {
        idToken: 'mock-google-token',
        accessToken: 'mock-access-token',
        deviceInfo: {
          deviceId: 'mock-device-id',
          platform: Platform.OS,
          version: '1.0.0'
        }
      };
      
      await googleLogin(googleData);
      
      // Check if login was successful
      if (authLoading) {
        setTimeout(() => {
          if (!authError) {
            navigation.navigate('Main' as never);
          } else {
            Alert.alert('Google Sign-Up Failed', authError || 'Google sign-up failed.');
          }
        }, 100);
      }
    } catch (err: any) {
      logger.error('Google registration error:', err);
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