// Base Theme Colors (Green Theme)
export const baseColors = {
  // Primary Colors (Green)
  primary: '#2E7D32',
  primaryLight: '#4CAF50',
  primaryDark: '#1B5E20',
  primaryLighter: '#81C784',
  primaryLightest: '#A5D6A7',
  
  // Secondary Colors (Complementary)
  secondary: '#FF6F00',
  secondaryLight: '#FFB74D',
  
  // Background & Surface
  background: '#FAFAFA',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  input: '#F5F5F5',
  
  // Text Colors
  textPrimary: '#212121',
  textSecondary: '#757575',
  textHint: '#BDBDBD',
  onPrimary: '#FFFFFF',
  
  // Status Colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  // Additional Colors
  border: '#E0E0E0',
  divider: '#EEEEEE',
  overlay: 'rgba(0, 0, 0, 0.5)',
  shadow: 'rgba(0, 0, 0, 0.1)',
  disabled: '#BDBDBD',
  placeholder: '#9E9E9E',
  
  // Achievement & Quick Action Colors - Green Theme Variants
  achievementEarned: '#4CAF50',
  achievementLocked: '#BDBDBD',
  achievementBgEarned: '#E8F5E8',
  achievementBgLocked: '#F5F5F5',
  quickActionPrimary: '#2E7D32',
  quickActionSecondary: '#4CAF50',
  quickActionAccent: '#81C784',
  
  // Stats Card Colors - Green Theme Variants
  statsDonations: '#2E7D32',
  statsClaims: '#4CAF50',
  statsFood: '#66BB6A',
  statsRating: '#81C784',
};

// Dark Theme Colors (Muted Green Theme)
export const darkColors = {
  // Primary Colors (Muted Green)
  primary: '#4A7C59',
  primaryLight: '#5A8A6A',
  primaryDark: '#3A5A47',
  primaryLighter: '#6B9A7B',
  primaryLightest: '#7CAA8C',
  
  // Secondary Colors (Complementary)
  secondary: '#B8860B',
  secondaryLight: '#DAA520',
  
  // Background & Surface
  background: '#0A0F0A',
  surface: '#1A1F1A',
  card: '#262B26',
  input: '#2A3A2A',
  
  // Text Colors
  textPrimary: '#E0E0E0',
  textSecondary: '#BDBDBD',
  textHint: '#757575',
  onPrimary: '#000000',
  
  // Status Colors
  success: '#4A7C59',
  warning: '#B8860B',
  error: '#8B4513',
  info: '#4682B4',
  
  // Additional Colors
  border: '#3A4A3A',
  divider: '#2A352A',
  overlay: 'rgba(0, 0, 0, 0.7)',
  shadow: 'rgba(0, 0, 0, 0.3)',
  disabled: '#757575',
  placeholder: '#9E9E9E',
  
  // Achievement & Quick Action Colors - Muted Green Theme Variants
  achievementEarned: '#4A7C59',
  achievementLocked: '#5A5A5A',
  achievementBgEarned: '#1A2A1A',
  achievementBgLocked: '#2A3A2A',
  quickActionPrimary: '#4A7C59',
  quickActionSecondary: '#5A8A6A',
  quickActionAccent: '#6B9A7B',
  
  // Stats Card Colors - Muted Green Theme Variants
  statsDonations: '#3A5A47',
  statsClaims: '#4A7C59',
  statsFood: '#5A8A6A',
  statsRating: '#6B9A7B',
};

// Admin Theme Overrides
export const adminColors = {
  light: {
    background: '#F8FFF8',
    input: '#F5FFF5',
    border: '#E8F5E8',
    divider: '#F0FFF0',
    shadow: 'rgba(46, 125, 50, 0.1)',
  },
  dark: {
    background: '#0A1A0A',
    surface: '#1A2E1A',
    card: '#243D24',
    input: '#2A422A',
    border: '#3A5A3A',
    divider: '#2A452A',
    achievementBgLocked: '#2A422A',
  }
};

// Legacy exports for backward compatibility
export const mainLightColors = baseColors;
export const mainDarkColors = darkColors;
export const adminLightColors = { ...baseColors, ...adminColors.light };
export const adminDarkColors = { ...darkColors, ...adminColors.dark };
export const lightColors = baseColors;

// Food Category Colors
export const foodCategoryColors = {
  fruits: '#FF6B6B',
  vegetables: '#4ECDC4',
  dairy: '#45B7D1',
  bread: '#F7DC6F',
  canned: '#BB8FCE',
  frozen: '#85C1E9',
  pantry: '#F8C471',
  beverages: '#82E0AA',
  snacks: '#F1948A',
  meals: '#85C1E9',
  other: '#BDC3C7',
};

// Status Colors for Different States
export const statusColors = {
  available: '#4CAF50',
  claimed: '#FF9800',
  picked_up: '#2196F3',
  delivered: '#4CAF50',
  expired: '#F44336',
  cancelled: '#9E9E9E',
  scheduled: '#2196F3',
  in_progress: '#FF9800',
  in_transit: '#9C27B0',
  failed: '#F44336',
};

// Rating Colors
export const ratingColors = {
  1: '#F44336',
  2: '#FF5722',
  3: '#FF9800',
  4: '#FFC107',
  5: '#4CAF50',
};

// Export color types
export type ColorScheme = 'light' | 'dark';
export type FoodCategoryColor = keyof typeof foodCategoryColors;
export type StatusColor = keyof typeof statusColors;
export type RatingColor = keyof typeof ratingColors; 