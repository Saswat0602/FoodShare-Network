// Spacing System (8px grid)
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

// Padding
export const padding = {
  xs: spacing.xs,
  sm: spacing.sm,
  md: spacing.md,
  lg: spacing.lg,
  xl: spacing.xl,
  xxl: spacing.xxl,
  xxxl: spacing.xxxl,
};

// Margin
export const margin = {
  xs: spacing.xs,
  sm: spacing.sm,
  md: spacing.md,
  lg: spacing.lg,
  xl: spacing.xl,
  xxl: spacing.xxl,
  xxxl: spacing.xxxl,
};

// Border Radius
export const borderRadius = {
  none: 0,
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
  round: 50,
  full: 9999,
};

// Shadows
export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
};

// Layout Constants
export const layout = {
  // Screen dimensions
  screenPadding: spacing.md,
  screenPaddingHorizontal: spacing.md,
  screenPaddingVertical: spacing.md,

  // Header
  headerHeight: 56,
  headerPaddingHorizontal: spacing.md,

  // Bottom Tab
  bottomTabHeight: 80,
  bottomTabPaddingHorizontal: spacing.sm,

  // Card
  cardPadding: spacing.md,
  cardMargin: spacing.sm,
  cardBorderRadius: borderRadius.md,

  // Button
  buttonHeight: 48,
  buttonPaddingHorizontal: spacing.lg,
  buttonBorderRadius: borderRadius.md,

  // Input
  inputHeight: 48,
  inputPaddingHorizontal: spacing.md,
  inputBorderRadius: borderRadius.sm,

  // Avatar
  avatarSize: {
    xs: 24,
    sm: 32,
    md: 40,
    lg: 56,
    xl: 80,
    xxl: 120,
  },

  // Icon
  iconSize: {
    xs: 12,
    sm: 16,
    md: 24,
    lg: 32,
    xl: 48,
    xxl: 64,
  },

  // Touch Target (minimum 44px for accessibility)
  touchTarget: 44,
};

// Z-Index
export const zIndex = {
  base: 0,
  card: 1,
  dropdown: 10,
  modal: 100,
  overlay: 200,
  tooltip: 300,
  toast: 400,
};

// Export types
export type SpacingSize = keyof typeof spacing;
export type PaddingSize = keyof typeof padding;
export type MarginSize = keyof typeof margin;
export type BorderRadiusSize = keyof typeof borderRadius;
export type ShadowSize = keyof typeof shadows;
export type AvatarSize = keyof typeof layout.avatarSize;
export type IconSize = keyof typeof layout.iconSize; 