import React, { useState, useEffect, useCallback } from 'react';

import { logger } from '../../utils/logger';
import { View,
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
import { LoginScreenStyles } from './LoginScreenStyles';
import { useAuth } from '../../hooks/useAuth';
import { IS_DEVELOPMENT, API_CONFIG } from '../../config';
import { LoginCredentials } from '../../types/auth';

// Import custom components
import AuthHeader from '../../components/auth/AuthHeader';
import AuthInput from '../../components/auth/AuthInput';
import AuthButton from '../../components/auth/AuthButton';
import AuthFooter from '../../components/auth/AuthFooter';
import { testAsyncStorage, listAsyncStorageKeys, clearAllAsyncStorage } from '../../utils/testStorage';
import { loadAuthData } from '../../utils/authPersistence';

const LoginScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const { login, googleLogin, loading, error, clearError } = useAuth();
  
  // Form state
  const [email, setEmail] = useState(IS_DEVELOPMENT ? 'admin@foodshare.app' : '');
  const [password, setPassword] = useState(IS_DEVELOPMENT ? 'password123' : '');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [showDevCredentials, setShowDevCredentials] = useState(false);

  // Development credentials for testing
  const devCredentials = [
    {
      name: "Admin User",
      email: "admin@foodshare.app",
      password: "password123",
      role: "ADMIN",
      description: "System administrator with full access"
    },
    {
      name: "Sarah Johnson (Donor)",
      email: "sarah.johnson@example.com", 
      password: "password123",
      role: "DONOR",
      description: "Active food donor with 45 donations"
    },
    {
      name: "Community Food Bank",
      email: "info@communityfoodbank.org",
      password: "password123", 
      role: "RECIPIENT",
      description: "Food bank organization"
    },
    {
      name: "Emma (Volunteer)",
      email: "volunteer@foodshare.app",
      password: "password123",
      role: "VOLUNTEER", 
      description: "Community volunteer"
    }
  ];

  // Clear errors on mount
  useEffect(() => {
    clearError();
  }, [clearError]);

  // Validation
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!email.trim()) {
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
    logger.debug('🔐 LoginScreen.handleLogin called');
    logger.debug('🔐 Form data:', {
      email,
      password: password ? '***' : 'undefined',
    });

    if (!validateForm()) {
      logger.debug('❌ Form validation failed');
      return;
    }

    logger.debug('✅ Form validation passed');
    clearError();
    
    try {
      logger.debug('🔐 Calling login function...');
      const credentials: LoginCredentials = { email: email.trim(), password };
      const res: any = await login(credentials);
      // If server requires email verification, redirect to OTP
      const loggedInUser = res?.payload?.user || res?.user;
      if (loggedInUser && loggedInUser.isVerified === false) {
        navigation.navigate('OTPVerification', { email });
        return;
      }
      
      // Check if login was successful by checking the auth state
      // The Redux action will update the state, and we can check if user is authenticated
      if (loading) {
        // Wait for the action to complete
        setTimeout(() => {
          if (!error) {
             logger.debug('✅ Login successful, navigating to Main');
            navigation.navigate('Main');
          } else {
            logger.debug('❌ Login failed');
            Alert.alert('Login Failed', error || 'Login failed. Please check your credentials.');
          }
        }, 100);
      }
    } catch (err: any) {
      logger.error('❌ Login error:', err);
      Alert.alert('Login Error', err.message || 'An unexpected error occurred. Please try again.');
    }
  };

  // Handle Google login
  const handleGoogleLogin = async () => {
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
      if (loading) {
        setTimeout(() => {
          if (!error) {
            navigation.navigate('Main' as never);
          } else {
            Alert.alert('Google Sign-In Failed', error || 'Google sign-in failed.');
          }
        }, 100);
      }
    } catch (err: any) {
      logger.error('Google login error:', err);
      Alert.alert(
        'Google Sign-In Error',
        err.message || 'An unexpected error occurred. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  // Fill credentials for testing
  const fillCredentials = (email: string, password: string) => {
    setEmail(email);
    setPassword(password);
    setErrors({});
    if (error) clearError();
  };

  // Test AsyncStorage functionality
  const testStorage = async () => {
    try {
      logger.debug('🧪 Testing AsyncStorage from LoginScreen...');
      
      // Test basic storage
      const storageTest = await testAsyncStorage();
      if (storageTest) {
        Alert.alert('Storage Test', 'AsyncStorage is working correctly!');
      } else {
        Alert.alert('Storage Test', 'AsyncStorage test failed!');
      }
      
      // List all keys
      await listAsyncStorageKeys();
      
      // Test auth data loading
      const authData = await loadAuthData();
      if (authData) {
        Alert.alert('Auth Data Test', `Auth data found:\n- User: ${authData.user ? 'Yes' : 'No'}\n- Token: ${authData.token ? 'Yes' : 'No'}\n- Refresh Token: ${authData.refreshToken ? 'Yes' : 'No'}`);
      } else {
        Alert.alert('Auth Data Test', 'No auth data found in storage');
      }
    } catch (error: any) {
      logger.error('❌ Storage test error:', error);
      Alert.alert('Storage Test Error', error?.message || 'Unknown error');
    }
  };

  // Clear all storage
  const clearStorage = async () => {
    try {
      await clearAllAsyncStorage();
      Alert.alert('Storage Cleared', 'All AsyncStorage data has been cleared');
    } catch (error: any) {
      logger.error('❌ Clear storage error:', error);
      Alert.alert('Clear Storage Error', error?.message || 'Unknown error');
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
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={LoginScreenStyles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          bounces={true}
          alwaysBounceVertical={false}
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

            {/* Development Credentials Section */}
            {IS_DEVELOPMENT && (
              <View style={LoginScreenStyles.devSection}>
                <View style={LoginScreenStyles.dividerContainer}>
                  <View style={[LoginScreenStyles.divider, { backgroundColor: theme.colors.border }]} />
                  <Text style={[LoginScreenStyles.dividerText, { color: theme.colors.textSecondary }]}>
                    Development
                  </Text>
                  <View style={[LoginScreenStyles.divider, { backgroundColor: theme.colors.border }]} />
                </View>

                <TouchableOpacity
                  style={[LoginScreenStyles.devToggleButton, { borderColor: theme.colors.border }]}
                  onPress={() => setShowDevCredentials(!showDevCredentials)}
                >
                  <Text style={[LoginScreenStyles.devToggleText, { color: theme.colors.textSecondary }]}>
                    Test Credentials
                  </Text>
                  <Text style={[LoginScreenStyles.devToggleIcon, { color: theme.colors.textSecondary }]}>
                    {showDevCredentials ? '▼' : '▶'}
                  </Text>
                </TouchableOpacity>

                {showDevCredentials && (
                  <View style={[LoginScreenStyles.devCredentialsContainer, { backgroundColor: theme.colors.surface }]}>
                    <View style={[LoginScreenStyles.devNote, { backgroundColor: theme.colors.warning + '20' }]}>
                      <Text style={[LoginScreenStyles.devNoteText, { color: theme.colors.warning }]}>
                        Note: All test users use password: password123
                      </Text>
                    </View>
                    
                    {/* Storage Test Buttons */}
                    <View style={LoginScreenStyles.devTestButtonsContainer}>
                      <TouchableOpacity
                        style={[LoginScreenStyles.devTestButton, { backgroundColor: theme.colors.primary }]}
                        onPress={testStorage}
                      >
                        <Text style={[LoginScreenStyles.devTestButtonText, { color: theme.colors.onPrimary }]}>
                          Test Storage
                        </Text>
                      </TouchableOpacity>
                      
                      <TouchableOpacity
                        style={[LoginScreenStyles.devTestButton, { backgroundColor: theme.colors.error }]}
                        onPress={clearStorage}
                      >
                        <Text style={[LoginScreenStyles.devTestButtonText, { color: theme.colors.onPrimary }]}>
                          Clear Storage
                        </Text>
                      </TouchableOpacity>
                    </View>
                    
                    {devCredentials.map((cred, index) => (
                      <View key={index} style={[LoginScreenStyles.devCredentialCard, { backgroundColor: theme.colors.background }]}>
                        <View style={LoginScreenStyles.devCredentialHeader}>
                          <View style={LoginScreenStyles.devCredentialInfo}>
                            <Text style={[LoginScreenStyles.devCredentialName, { color: theme.colors.textPrimary }]}>
                              {cred.name}
                            </Text>
                            <Text style={[LoginScreenStyles.devCredentialDesc, { color: theme.colors.textSecondary }]}>
                              {cred.description}
                            </Text>
                            <View style={[LoginScreenStyles.devCredentialRole, { backgroundColor: theme.colors.primary + '20' }]}>
                              <Text style={[LoginScreenStyles.devCredentialRoleText, { color: theme.colors.primary }]}>
                                {cred.role}
                              </Text>
                            </View>
                          </View>
                          <TouchableOpacity
                            style={[LoginScreenStyles.devFillButton, { borderColor: theme.colors.primary }]}
                            onPress={() => fillCredentials(cred.email, cred.password)}
                          >
                            <Text style={[LoginScreenStyles.devFillButtonText, { color: theme.colors.primary }]}>
                              Fill
                            </Text>
                          </TouchableOpacity>
                        </View>
                        
                        <View style={LoginScreenStyles.devCredentialDetails}>
                          <View style={LoginScreenStyles.devCredentialRow}>
                            <Text style={[LoginScreenStyles.devCredentialLabel, { color: theme.colors.textSecondary }]}>
                              Email:
                            </Text>
                            <Text style={[LoginScreenStyles.devCredentialValue, { color: theme.colors.textPrimary }]}>
                              {cred.email}
                            </Text>
                          </View>
                          <View style={LoginScreenStyles.devCredentialRow}>
                            <Text style={[LoginScreenStyles.devCredentialLabel, { color: theme.colors.textSecondary }]}>
                              Password:
                            </Text>
                            <Text style={[LoginScreenStyles.devCredentialValue, { color: theme.colors.textPrimary }]}>
                              ••••••••
                            </Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}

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