import { StyleSheet, ViewStyle, TextStyle, ImageStyle } from 'react-native';

export const createDonationItemStyles = (theme: any) => StyleSheet.create({
  // Compact variant styles
  compactContainer: {
    backgroundColor: theme.colors.card,
    marginVertical: 4,
    borderRadius: 12,
    padding: 12,
  },

  // Card variant styles - more compact and practical
  cardContainer: {
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border || '#E5E5E5',
    backgroundColor: theme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  } as ViewStyle,

  // Image styles - smaller and more practical
  cardImage: {
    width: '100%',
    height: 100,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  } as ImageStyle,

  // Card content - more compact padding
  cardContent: {
    padding: 12,
  },

  // Header section - more compact
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },

  titleContainer: {
    flex: 1,
    marginRight: 8,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
    lineHeight: 20,
  },

  categoryTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.primary + '15',
  },

  categoryText: {
    fontSize: 9,
    fontWeight: '500',
    marginLeft: 2,
    textTransform: 'uppercase',
    color: theme.colors.primary,
  },

  // Key info section - more compact
  keyInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },

  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: theme.colors.primary + '10',
    flexShrink: 1,
    marginRight: 6,
    maxWidth: '60%',
  },

  quantityText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
    marginLeft: 4,
    flexShrink: 1,
    flexWrap: 'wrap',
  },

  expiryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: '#FFC107' + '15',
    borderColor: '#FFC107' + '30',
    flexShrink: 1,
    maxWidth: '40%',
  },

  expiryText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
    color: '#FFC107',
    flexShrink: 1,
    flexWrap: 'wrap',
  },

  // Donor section - more compact
  donorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  donorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  donorAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },

  donorAvatarText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.primary,
  },

  donorDetails: {
    // Container for donor name and date
  },

  donorName: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.textPrimary,
  },

  donorDate: {
    fontSize: 10,
    color: theme.colors.textHint,
  },

  claimButton: {
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },

  claimButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.colors.onPrimary,
  },

  // Detailed variant styles - more compact
  detailedContainer: {
    marginVertical: 4,
    borderWidth: 1,
    borderColor: theme.colors.border || '#E5E5E5',
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
  },

  detailedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 12,
  },

  statusIndicator: {
    width: 3,
    height: 32,
    borderRadius: 2,
    marginRight: 10,
  },

  statusIndicatorInactive: {
    backgroundColor: '#6b7280',
  },

  statusIndicatorActive: {
    backgroundColor: theme.colors.primary,
  },

  iconContainer: {
    marginRight: 10,
  },

  contentContainer: {
    flex: 1,
  },

  detailedTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 4,
  },

  detailedDescription: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.textSecondary,
  },

  // Photos section - more compact
  photosSection: {
    marginBottom: 12,
    paddingHorizontal: 12,
  },

  photosTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.textPrimary,
    marginBottom: 6,
  },

  photosContainer: {
    flexDirection: 'row',
    gap: 6,
  },

  photo: {
    width: 60,
    height: 60,
    borderRadius: 6,
  } as ImageStyle,

  morePhotosContainer: {
    width: 60,
    height: 60,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.primary + '15',
  },

  morePhotosText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.primary,
  },

  // Info items section - more compact
  infoSection: {
    gap: 6,
    marginBottom: 12,
    paddingHorizontal: 12,
  },

  infoItem: {
    backgroundColor: theme.colors.primary + '10',
    padding: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: theme.colors.primary + '20',
    marginBottom: 2,
  },

  // Actions section
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },

  actionButton: {
    flex: 1,
    elevation: 0,
    shadowOpacity: 0,
    backgroundColor: 'transparent',
    borderColor: theme.colors.primary,
  },

  actionButtonInactive: {
    borderColor: '#6b7280',
  },
});

export default createDonationItemStyles;