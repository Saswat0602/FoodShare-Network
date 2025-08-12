import React, { Component, ErrorInfo, ReactNode } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundaryClass extends Component<Props & { theme: any }, State> {
  constructor(props: Props & { theme: any }) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // Call the onError callback if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Log to console for debugging
    console.group('🚨 ErrorBoundary Error Details');
    console.error('Error:', error);
    console.error('Error Info:', errorInfo);
    console.error('Component Stack:', errorInfo.componentStack);
    console.groupEnd();
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReportError = () => {
    const { error, errorInfo } = this.state;
    if (error) {
      Alert.alert(
        'Report Error',
        'Would you like to report this error?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Report',
            onPress: () => {
              // Here you could send the error to your error reporting service
              console.log('Error reported:', { error, errorInfo });
              Alert.alert('Thank you', 'Error has been reported.');
            },
          },
        ]
      );
    }
  };

  render() {
    const { theme } = this.props;
    
    if (this.state.hasError) {
      // If a custom fallback is provided, use it
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Error Icon */}
            <View style={styles.iconContainer}>
              <View style={[styles.iconBackground, { backgroundColor: theme.colors.error + '20' }]}>
                <MaterialIcons 
                  name="error-outline" 
                  size={64} 
                  color={theme.colors.error} 
                />
              </View>
            </View>

            {/* Error Title */}
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              Oops! Something went wrong
            </Text>

            {/* Error Message */}
            <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
              We encountered an unexpected error. Please try again or contact support if the problem persists.
            </Text>

            {/* Error Details (only in development) */}
            {__DEV__ && this.state.error && (
              <View style={[styles.errorDetails, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.errorDetailsTitle, { color: theme.colors.textPrimary }]}>
                  Error Details (Development):
                </Text>
                <Text style={[styles.errorText, { color: theme.colors.error }]}>
                  {this.state.error.message}
                </Text>
                {this.state.errorInfo && (
                  <Text style={[styles.errorStack, { color: theme.colors.textSecondary }]}>
                    {this.state.errorInfo.componentStack}
                  </Text>
                )}
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: theme.colors.primary }]}
                onPress={this.handleRetry}
                activeOpacity={0.8}
              >
                <MaterialIcons name="refresh" size={20} color={theme.colors.onPrimary} />
                <Text style={[styles.retryButtonText, { color: theme.colors.onPrimary }]}>
                  Try Again
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.reportButton, { borderColor: theme.colors.primary }]}
                onPress={this.handleReportError}
                activeOpacity={0.8}
              >
                <MaterialIcons name="bug-report" size={20} color={theme.colors.primary} />
                <Text style={[styles.reportButtonText, { color: theme.colors.primary }]}>
                  Report Error
                </Text>
              </TouchableOpacity>
            </View>

            {/* Help Text */}
            <Text style={[styles.helpText, { color: theme.colors.textSecondary }]}>
              If this problem continues, please restart the app or contact support.
            </Text>
          </ScrollView>
        </View>
      );
    }

    return this.props.children;
  }
}

// Wrapper component to provide theme context
export const ErrorBoundary: React.FC<Props> = (props) => {
  const { theme } = useTheme();
  return <ErrorBoundaryClass {...props} theme={theme} />;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconBackground: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  errorDetails: {
    width: '100%',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  errorDetailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 8,
  },
  errorStack: {
    fontSize: 10,
    fontFamily: 'monospace',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
  },
  reportButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  helpText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default ErrorBoundary; 