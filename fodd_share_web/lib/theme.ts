import { lightColors, darkColors } from './colors';

// CSS Variables for Light Theme
export const lightThemeVars = {
  // Primary Colors
  '--color-primary': lightColors.primary,
  '--color-primary-light': lightColors.primaryLight,
  '--color-primary-dark': lightColors.primaryDark,
  '--color-secondary': lightColors.secondary,
  '--color-secondary-light': lightColors.secondaryLight,

  // Background & Surface
  '--color-background': lightColors.background,
  '--color-surface': lightColors.surface,
  '--color-card': lightColors.card,
  '--color-input': lightColors.input,

  // Text Colors
  '--color-text-primary': lightColors.textPrimary,
  '--color-text-secondary': lightColors.textSecondary,
  '--color-text-hint': lightColors.textHint,
  '--color-on-primary': lightColors.onPrimary,

  // Status Colors
  '--color-success': lightColors.success,
  '--color-warning': lightColors.warning,
  '--color-error': lightColors.error,
  '--color-info': lightColors.info,

  // Additional Colors
  '--color-border': lightColors.border,
  '--color-divider': lightColors.divider,
  '--color-overlay': lightColors.overlay,
  '--color-shadow': lightColors.shadow,
  '--color-disabled': lightColors.disabled,
  '--color-placeholder': lightColors.placeholder,
};

// CSS Variables for Dark Theme
export const darkThemeVars = {
  // Primary Colors
  '--color-primary': darkColors.primary,
  '--color-primary-light': darkColors.primaryLight,
  '--color-primary-dark': darkColors.primaryDark,
  '--color-secondary': darkColors.secondary,
  '--color-secondary-light': darkColors.secondaryLight,

  // Background & Surface
  '--color-background': darkColors.background,
  '--color-surface': darkColors.surface,
  '--color-card': darkColors.card,
  '--color-input': darkColors.input,

  // Text Colors
  '--color-text-primary': darkColors.textPrimary,
  '--color-text-secondary': darkColors.textSecondary,
  '--color-text-hint': darkColors.textHint,
  '--color-on-primary': darkColors.onPrimary,

  // Status Colors
  '--color-success': darkColors.success,
  '--color-warning': darkColors.warning,
  '--color-error': darkColors.error,
  '--color-info': darkColors.info,

  // Additional Colors
  '--color-border': darkColors.border,
  '--color-divider': darkColors.divider,
  '--color-overlay': darkColors.overlay,
  '--color-shadow': darkColors.shadow,
  '--color-disabled': darkColors.disabled,
  '--color-placeholder': darkColors.placeholder,
};

// Theme configuration for next-themes
export const themeConfig = {
  light: lightThemeVars,
  dark: darkThemeVars,
};

// Utility function to get theme variables
export const getThemeVars = (theme: 'light' | 'dark') => {
  return theme === 'light' ? lightThemeVars : darkThemeVars;
};

// Common styles that can be used across components
export const commonStyles = {
  // Container styles
  container: 'flex-1 px-4 py-4',
  
  // Card styles
  card: 'bg-card rounded-lg p-4 my-2 shadow-md',
  
  // Button styles
  button: 'h-12 rounded-lg flex justify-center items-center px-6',
  
  // Input styles
  input: 'h-12 rounded-lg px-4 border border-border bg-input',
  
  // Text styles
  text: 'text-text-primary',
  
  // Heading styles
  heading: 'text-2xl font-semibold text-text-primary mb-2',
  
  // Row styles
  row: 'flex flex-row items-center',
  
  // Center styles
  center: 'flex justify-center items-center',
  
  // Space between styles
  spaceBetween: 'flex flex-row justify-between items-center',
}; 