import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useDispatch } from 'react-redux';
import { setUser } from '../../redux/slices/authSlice';
import { useNavigation } from '@react-navigation/native';
import { AppDispatch } from '../../redux/store';
import { LoginScreenStyles } from './LoginScreenStyles';

// Import custom components
import AuthHeader from '../../components/auth/AuthHeader';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import AuthFooter from '../../components/auth/AuthFooter';

const LoginScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation();
  
  // Form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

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

  // Handle login - Development mode (bypass validation)
  const handleLogin = async () => {
    setLoading(true);
    
    try {
      // Quick loading for development
      await new Promise(resolve => setTimeout(resolve, 500));
      
      dispatch(setUser({
        id: '1',
        fullName: 'Demo User',
        email: email || 'demo@foodshare.com',
        phone: '1234567890',
        role: 'donor',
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
      
      // Navigate to main app for development
      navigation.navigate('Main' as never);
      
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  // Handle social login
  const handleSocialLogin = (provider: string) => {
    console.log(`${provider} login pressed`);
    // Implement social login logic here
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
              <View style={LoginScreenStyles.socialButton}>
                <AuthButton
                  title="Continue with Google"
                  onPress={() => handleSocialLogin('google')}
                  variant="outline"
                  icon="google"
                  iconPosition="left"
                />
              </View>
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