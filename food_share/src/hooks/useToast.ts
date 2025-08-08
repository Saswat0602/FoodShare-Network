import { useCallback } from 'react';
import { Alert, ToastAndroid, Platform } from 'react-native';

interface ToastConfig {
  message: string;
  duration?: 'short' | 'long';
  type?: 'success' | 'error' | 'warning' | 'info';
}

export const useToast = () => {
  const showToast = useCallback((config: ToastConfig) => {
    const { message, duration = 'short', type = 'info' } = config;
    
    if (Platform.OS === 'android') {
      const toastDuration = duration === 'long' ? ToastAndroid.LONG : ToastAndroid.SHORT;
      ToastAndroid.show(message, toastDuration);
    } else {
      // For iOS, use Alert as a fallback
      const title = type === 'error' ? 'Error' : 
                   type === 'warning' ? 'Warning' : 
                   type === 'success' ? 'Success' : 'Info';
      
      Alert.alert(title, message);
    }
  }, []);

  const showSuccess = useCallback((message: string, duration?: 'short' | 'long') => {
    showToast({ message, duration, type: 'success' });
  }, [showToast]);

  const showError = useCallback((message: string, duration?: 'short' | 'long') => {
    showToast({ message, duration, type: 'error' });
  }, [showToast]);

  const showWarning = useCallback((message: string, duration?: 'short' | 'long') => {
    showToast({ message, duration, type: 'warning' });
  }, [showToast]);

  const showInfo = useCallback((message: string, duration?: 'short' | 'long') => {
    showToast({ message, duration, type: 'info' });
  }, [showToast]);

  return {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
};

export default useToast;
