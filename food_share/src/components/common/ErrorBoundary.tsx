import React, { Component, ReactNode } from 'react';

import { logger } from '../../utils/logger';
import { View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

// Fallback theme for when ThemeProvider is not available
const fallbackTheme = {
  colors: {
    background: '#FFFFFF',
    surface: '#F5F5F5',
    primary: '#007AFF',
    error: '#FF3B30',
    textPrimary: '#000000',
    textSecondary: '#666666',
    onPrimary: '#FFFFFF',
    border: '#E0E0E0',
    shadow: '#000000',
  },
};

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ErrorBoundaryClass extends Component<Props, State> {
  constructor(props: Props) {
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

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    logger.error('ErrorBoundary caught an error:', error, 'ErrorBoundary');
    
    this.setState({
      error,
      errorInfo,
    });

    // Call external error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReportError = () => {
    Alert.alert(
      'Report Error',
      'Would you like to report this error to our support team?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Report',
          onPress: () => {
            // Here you can implement error reporting logic
            Alert.alert(
              'Error Reported',
              'Thank you for reporting this error. Our team will investigate.',
              [{ text: 'OK' }]
            );
          },
        },
      ]
    );
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const theme = fallbackTheme; // Use fallback theme instead of useTheme

      return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.iconContainer}>
              <View style={[styles.iconBackground, { backgroundColor: theme.colors.error + '20' }]}>
                <MaterialIcons name="error-outline" size={64} color={theme.colors.error} />
              </View>
            </View>
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Oops! Something went wrong</Text>
            <Text style={[styles.message, { color: theme.colors.textSecondary }]}>We encountered an unexpected error. Please try again or contact support if the problem persists.</Text>
            {__DEV__ && this.state.error && (
              <View style={[styles.errorDetails, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.errorDetailsTitle, { color: theme.colors.textPrimary }]}>Error Details (Development):</Text>
                <Text style={[styles.errorText, { color: theme.colors.error }]}>{this.state.error.message}</Text>
                {this.state.errorInfo && (<Text style={[styles.errorStack, { color: theme.colors.textSecondary }]}>{this.state.errorInfo.componentStack}</Text>)}
              </View>
            )}
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={[styles.retryButton, { backgroundColor: theme.colors.primary }]} onPress={this.handleRetry} activeOpacity={0.8}>
                <MaterialIcons name="refresh" size={20} color={theme.colors.onPrimary} />
                <Text style={[styles.retryButtonText, { color: theme.colors.onPrimary }]}>Try Again</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.reportButton, { borderColor: theme.colors.primary }]} onPress={this.handleReportError} activeOpacity={0.8}>
                <MaterialIcons name="bug-report" size={20} color={theme.colors.primary} />
                <Text style={[styles.reportButtonText, { color: theme.colors.primary }]}>Report Error</Text>
              </TouchableOpacity>
            </View>
            <Text style={[styles.helpText, { color: theme.colors.textSecondary }]}>If this problem continues, please restart the app or contact support.</Text>
          </ScrollView>
        </View>
      );
    }

    return this.props.children;
  }
}

// Export the class component directly to avoid useTheme hook
export const ErrorBoundary: React.FC<Props> = (props) => {
  return <ErrorBoundaryClass {...props} />;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
    width: '100%',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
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
    paddingHorizontal: 16,
  },
  errorDetails: {
    width: '100%',
    padding: 16,
    borderRadius: 8,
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
    lineHeight: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 120,
    justifyContent: 'center',
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 120,
    justifyContent: 'center',
  },
  reportButtonText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  helpText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
}); 