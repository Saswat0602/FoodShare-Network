// Light Theme Colors
export const lightColors = {
  // Primary Colors
  primary: '#2E7D32',
  primaryLight: '#4CAF50',
  primaryDark: '#1B5E20',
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
};

// Dark Theme Colors
export const darkColors = {
  // Primary Colors
  primary: '#4CAF50',
  primaryLight: '#81C784',
  primaryDark: '#2E7D32',
  secondary: '#FFB74D',
  secondaryLight: '#FFCC02',

  // Background & Surface
  background: '#121212',
  surface: '#1E1E1E',
  card: '#2D2D2D',
  input: '#3C3C3C',

  // Text Colors
  textPrimary: '#E0E0E0',
  textSecondary: '#BDBDBD',
  textHint: '#757575',
  onPrimary: '#000000',

  // Status Colors
  success: '#66BB6A',
  warning: '#FFB74D',
  error: '#EF5350',
  info: '#42A5F5',

  // Additional Colors
  border: '#424242',
  divider: '#2D2D2D',
  overlay: 'rgba(0, 0, 0, 0.7)',
  shadow: 'rgba(0, 0, 0, 0.3)',
  disabled: '#757575',
  placeholder: '#9E9E9E',
};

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