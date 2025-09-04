import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
const TAB_WIDTH = width / 2; // 2 tabs

export const DonationsScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  
  // Header styles
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 2,
  },
  
  headerSubtitle: {
    fontSize: 14,
    opacity: 0.7,
  },
  
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  
  createButtonText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  
  // Tab Container
  tabContainer: {
    flex: 1,
  },
  
  // Custom Tab Bar styles
  tabBarContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    elevation: 0,
    shadowOpacity: 0,
    height: 56,
    position: 'relative',
  },
  
  indicator: {
    position: 'absolute',
    bottom: 0,
    height: 3,
    width: TAB_WIDTH,
    borderRadius: 2,
  },
  
  tabButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  
  tabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  tabIcon: {
    marginRight: 6,
  },
  
  tabLabel: {
    fontSize: 14,
    textAlign: 'center',
  },
  
  // Tab Content styles
  tabContentContainer: {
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
  
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'center',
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
  
  // Search and Filter Styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    paddingVertical: 4,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Results Header
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  resultsText: {
    fontSize: 14,
    fontWeight: '500',
  },
  
  // Loading Footer
  loadingFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  loadingFooterText: {
    fontSize: 14,
  },
});

export default DonationsScreenStyles;
