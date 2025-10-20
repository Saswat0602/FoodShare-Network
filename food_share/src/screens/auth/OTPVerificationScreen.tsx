import React, { useState, useEffect } from 'react';

import { logger } from '../../utils/logger';
import {  View,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../contexts/ThemeContext';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types/navigation';
import { OTPVerificationScreenStyles } from './OTPVerificationScreenStyles';

// Import custom components
import AuthHeader from '../../components/auth/AuthHeader';
import AuthButton from '../../components/auth/AuthButton';
import AuthFooter from '../../components/auth/AuthFooter';
import OTPInput from '../../components/auth/OTPInput';
import { useAuth } from '../../hooks/useAuth';
import { VerifyOTPData } from '../../types/auth';

const OTPVerificationScreen: React.FC = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();
  const route = useRoute<RouteProp<AuthStackParamList, 'OTPVerification'>>();
  const { verifyOTP } = useAuth();
  const email: string | undefined = route.params?.email;
  
  // Form state
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [canResend, setCanResend] = useState(false);

  // Timer effect
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  // Handle OTP verification
  const handleVerifyOTP = async () => {
    if (otp.length !== 6 || !email) return;

    setLoading(true);
    try {
      const payload: VerifyOTPData = { email, otp };
      await verifyOTP(payload);
      // On success, go to Login so user can sign in
      navigation.navigate('Login' as never);
    } catch (error) {
      // Keep user on screen; optionally show toast (UI lib)
      // console.error already in hook
    } finally {
      setLoading(false);
    }
  };

  // Handle resend OTP
  const handleResendOTP = async () => {
    if (!canResend) return;

    setResendLoading(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Reset timer
      setTimeLeft(30);
      setCanResend(false);
      setOtp('');
      
      logger.debug('OTP resent successfully');
    } catch (error) {
      logger.error('Resend OTP error:', error);
    } finally {
      setResendLoading(false);
    }
  };

  // Handle OTP completion
  const handleOTPComplete = (code: string) => {
    setOtp(code);
    // Auto-verify when OTP is complete
    if (code.length === 6) {
      handleVerifyOTP();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={[
      OTPVerificationScreenStyles.container, 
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
          contentContainerStyle={OTPVerificationScreenStyles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <AuthHeader
            title="Verify Your Email"
            subtitle="We've sent a 6-digit code to your email"
            showLogo={false}
          />

          <View style={OTPVerificationScreenStyles.otpContainer}>
            <OTPInput
              length={6}
              value={otp}
              onChangeText={setOtp}
              onComplete={handleOTPComplete}
            />
          </View>

          <View style={OTPVerificationScreenStyles.buttonContainer}>
            <AuthButton
              title="Verify Code"
              onPress={handleVerifyOTP}
              loading={loading}
              disabled={otp.length !== 6}
              size="large"
              icon="verified"
            />
          </View>

          <View style={OTPVerificationScreenStyles.resendContainer}>
            <Text style={[OTPVerificationScreenStyles.resendText, { color: theme.colors.textSecondary }]}>
              Didn't receive the code?
      </Text>
            
            {canResend ? (
              <AuthButton
                title="Resend Code"
                onPress={handleResendOTP}
                loading={resendLoading}
                variant="text"
                size="small"
              />
            ) : (
              <Text style={[OTPVerificationScreenStyles.timerText, { color: theme.colors.textSecondary }]}>
                Resend code in {formatTime(timeLeft)}
      </Text>
            )}
          </View>

          <View style={OTPVerificationScreenStyles.backToLoginContainer}>
             <AuthFooter
               text={email ? `Verifying ${email}` : 'Wrong email address?'}
               linkText="Go back"
               onLinkPress={() => navigation.navigate('Login' as never)}
             />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default OTPVerificationScreen; 