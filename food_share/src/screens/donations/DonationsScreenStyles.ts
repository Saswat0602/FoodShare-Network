import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const DonationsScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  // Header styles
  headerContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  
  // Tab Navigator styles
  tabNavigator: {
    backgroundColor: 'transparent',
  },
  
  tabBar: {
    backgroundColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  
  tabIndicator: {
    backgroundColor: '#007AFF',
    height: 3,
    borderRadius: 2,
  },
  
  tabLabel: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'none',
  },
  
  // Tab Content styles
  tabContent: {
    flex: 1,
  },
  
  // Empty state styles
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 300,
  },
  
  emptyIcon: {
    marginBottom: 16,
  },
  
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  
  // List styles
  listContainer: {
    flex: 1,
  },
  
  listHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  
  listHeaderText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  
  listContent: {
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexGrow: 1,
  },
  
  // Loading styles
  loadingContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Error styles
  errorContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  errorText: {
    marginBottom: 10,
    fontSize: 16,
    textAlign: 'center',
  },
  
  retryButton: {
    textDecorationLine: 'underline',
    fontSize: 16,
  },
  
  // Donation item styles
  donationItem: {
    marginVertical: 8,
  },
  
  // Responsive styles
  responsiveContainer: {
    width: width > 768 ? width * 0.8 : width,
    alignSelf: 'center',
  },
  
  // Animation styles
  fadeIn: {
    opacity: 1,
  },
  
  fadeOut: {
    opacity: 0,
  },
  
  // Shadow styles
  cardShadow: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  
  // Border styles
  borderBottom: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  
  // Spacing utilities
  spacing: {
    small: 8,
    medium: 16,
    large: 24,
    xlarge: 32,
  },
  
  // Typography
  typography: {
    h1: {
      fontSize: 24,
      fontWeight: '700',
    },
    h2: {
      fontSize: 20,
      fontWeight: '600',
    },
    h3: {
      fontSize: 18,
      fontWeight: '600',
    },
    body: {
      fontSize: 16,
      fontWeight: '400',
    },
    caption: {
      fontSize: 14,
      fontWeight: '400',
    },
    small: {
      fontSize: 12,
      fontWeight: '400',
    },
  },
  
  // Color utilities
  colors: {
    primary: '#007AFF',
    secondary: '#5856D6',
    success: '#34C759',
    warning: '#FF9500',
    error: '#FF3B30',
    info: '#5AC8FA',
    light: '#F2F2F7',
    dark: '#1C1C1E',
    gray: '#8E8E93',
    white: '#FFFFFF',
    black: '#000000',
  },
  
  // Border radius
  borderRadius: {
    small: 4,
    medium: 8,
    large: 12,
    xlarge: 16,
    round: 50,
  },
  
  // Z-index
  zIndex: {
    base: 1,
    dropdown: 1000,
    sticky: 1020,
    fixed: 1030,
    modalBackdrop: 1040,
    modal: 1050,
    popover: 1060,
    tooltip: 1070,
  },
});

export default DonationsScreenStyles;
