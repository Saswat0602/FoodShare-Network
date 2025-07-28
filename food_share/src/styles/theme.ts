import { lightColors, darkColors } from './colors';
import { typography } from './typography';
import { spacing, borderRadius, shadows, layout, zIndex } from './spacing';

// Theme Interface
export interface Theme {
  colors: typeof lightColors & { disabled?: string };
  typography: typeof typography;
  spacing: typeof spacing;
  borderRadius: typeof borderRadius;
  shadows: typeof shadows;
  layout?: typeof layout;
  zIndex: typeof zIndex;
}

// Light Theme
export const lightTheme: Theme = {
  colors: { ...lightColors, disabled: lightColors.disabled },
  typography,
  spacing,
  borderRadius,
  shadows,
  layout,
  zIndex,
};

// Dark Theme
export const darkTheme: Theme = {
  colors: { ...darkColors, disabled: darkColors.disabled },
  typography,
  spacing,
  borderRadius,
  shadows,
  layout,
  zIndex,
};

// Theme Provider Context
export type ThemeMode = 'light' | 'dark' | 'system';

// Get theme based on mode
export const getTheme = (mode: ThemeMode): Theme => {
  switch (mode) {
    case 'light':
      return lightTheme;
    case 'dark':
      return darkTheme;
    case 'system':
      // Default to light theme for now, will be handled by system preference
      return lightTheme;
    default:
      return lightTheme;
  }
};

// Common styles that can be used across components
export const commonStyles = {
  // Container styles
  container: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  
  // Card styles
  card: {
    backgroundColor: lightColors.card,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginVertical: spacing.sm,
    ...shadows.md,
  },
  
  // Button styles
  button: {
    height: layout.buttonHeight,
    borderRadius: layout.buttonBorderRadius,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    paddingHorizontal: layout.buttonPaddingHorizontal,
  },
  
  // Input styles
  input: {
    height: layout.inputHeight,
    borderRadius: layout.inputBorderRadius,
    paddingHorizontal: layout.inputPaddingHorizontal,
    borderWidth: 1,
    borderColor: lightColors.border,
    backgroundColor: lightColors.input,
  },
  
  // Text styles
  text: {
    ...typography.body1,
    color: lightColors.textPrimary,
  },
  
  // Heading styles
  heading: {
    ...typography.h2,
    color: lightColors.textPrimary,
    marginBottom: spacing.sm,
  },
  
  // Row styles
  row: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  
  // Center styles
  center: {
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  
  // Space between styles
  spaceBetween: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
};

// All types are exported above 