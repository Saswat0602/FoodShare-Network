'use client';

import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { lightColors, darkColors } from '../lib/colors';

export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  secondaryLight: string;
  background: string;
  surface: string;
  card: string;
  input: string;
  textPrimary: string;
  textSecondary: string;
  textHint: string;
  onPrimary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  border: string;
  divider: string;
  overlay: string;
  shadow: string;
  disabled: string;
  placeholder: string;
}

export const useAppTheme = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Get current theme colors
  const colors: ThemeColors = mounted 
    ? (resolvedTheme === 'dark' ? darkColors : lightColors)
    : lightColors;

  // Theme utilities
  const isDark = mounted && resolvedTheme === 'dark';
  const isLight = mounted && resolvedTheme === 'light';
  const isSystem = theme === 'system';

  // CSS class utilities
  const getThemeClasses = () => ({
    container: 'bg-background text-foreground',
    card: 'bg-card text-card-foreground border-border',
    surface: 'bg-secondary text-secondary-foreground',
    input: 'bg-input border-border text-foreground placeholder:text-muted-foreground',
    button: {
      primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
      outline: 'border border-border text-foreground hover:bg-accent hover:text-accent-foreground',
      ghost: 'text-foreground hover:bg-accent hover:text-accent-foreground',
      destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
    },
    status: {
      success: 'bg-green-600 text-white',
      warning: 'bg-yellow-600 text-white',
      error: 'bg-destructive text-destructive-foreground',
      info: 'bg-blue-600 text-white',
    },
    text: {
      primary: 'text-foreground',
      secondary: 'text-muted-foreground',
      muted: 'text-muted-foreground',
      success: 'text-green-600',
      warning: 'text-yellow-600',
      error: 'text-destructive',
      info: 'text-blue-600',
    }
  });

  // Get CSS variables for the current theme
  const getCSSVariables = () => {
    if (!mounted) return {};
    
    const themeColors = resolvedTheme === 'dark' ? darkColors : lightColors;
    
    return {
      '--color-primary': themeColors.primary,
      '--color-primary-light': themeColors.primaryLight,
      '--color-primary-dark': themeColors.primaryDark,
      '--color-secondary': themeColors.secondary,
      '--color-secondary-light': themeColors.secondaryLight,
      '--color-background': themeColors.background,
      '--color-surface': themeColors.surface,
      '--color-card': themeColors.card,
      '--color-input': themeColors.input,
      '--color-text-primary': themeColors.textPrimary,
      '--color-text-secondary': themeColors.textSecondary,
      '--color-text-hint': themeColors.textHint,
      '--color-on-primary': themeColors.onPrimary,
      '--color-success': themeColors.success,
      '--color-warning': themeColors.warning,
      '--color-error': themeColors.error,
      '--color-info': themeColors.info,
      '--color-border': themeColors.border,
      '--color-divider': themeColors.divider,
      '--color-overlay': themeColors.overlay,
      '--color-shadow': themeColors.shadow,
      '--color-disabled': themeColors.disabled,
      '--color-placeholder': themeColors.placeholder,
    };
  };

  // Apply theme to document
  const applyTheme = (themeName: 'light' | 'dark' | 'system') => {
    setTheme(themeName);
    
    // Update CSS variables
    const variables = getCSSVariables();
    const root = document.documentElement;
    
    Object.entries(variables).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  };

  // Toggle between light and dark
  const toggleTheme = () => {
    const newTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
  };

  // Get theme icon
  const getThemeIcon = () => {
    if (!mounted) return 'Monitor';
    
    switch (resolvedTheme) {
      case 'light':
        return 'Sun';
      case 'dark':
        return 'Moon';
      default:
        return 'Monitor';
    }
  };

  // Get status color for dynamic content
  const getStatusColor = (status: string): string => {
    const statusColorMap: Record<string, string> = {
      // Donation statuses
      available: colors.success,
      claimed: colors.warning,
      picked_up: colors.info,
      delivered: colors.success,
      expired: colors.error,
      cancelled: colors.disabled,
      
      // General statuses
      active: colors.success,
      pending: colors.warning,
      completed: colors.success,
      failed: colors.error,
      in_progress: colors.warning,
      scheduled: colors.info,
      confirmed: colors.info,
    };
    
    return statusColorMap[status.toLowerCase()] || colors.textSecondary;
  };

  // Get category color for food categories
  const getCategoryColor = (category: string): string => {
    const categoryColorMap: Record<string, string> = {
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
    
    return categoryColorMap[category.toLowerCase()] || colors.textSecondary;
  };

  return {
    // Theme state
    theme,
    resolvedTheme,
    mounted,
    isDark,
    isLight,
    isSystem,
    
    // Theme colors
    colors,
    
    // Theme methods
    setTheme,
    applyTheme,
    toggleTheme,
    
    // Utilities
    getThemeClasses,
    getCSSVariables,
    getThemeIcon,
    getStatusColor,
    getCategoryColor,
  };
};
