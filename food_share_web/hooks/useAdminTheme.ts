'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { useTheme } from 'next-themes';
import { 
  baseColors, 
  darkColors, 
  adminColors 
} from '../lib/colors';

export function useAdminTheme() {
  const pathname = usePathname();
  const { theme, systemTheme, resolvedTheme } = useTheme();
  
  const isAdminRoute = pathname?.startsWith('/admin') || false;
  // Use resolvedTheme which is the actual theme being applied
  const currentTheme = resolvedTheme || 'light';
  const isDark = currentTheme === 'dark';
  
  const colors = useMemo(() => {
    const baseColorSet = isDark ? darkColors : baseColors;
    
    if (isAdminRoute) {
      const adminOverrides = isDark ? adminColors.dark : adminColors.light;
      return { ...baseColorSet, ...adminOverrides };
    }
    
    return baseColorSet;
  }, [isAdminRoute, isDark]);

  const themeClasses = useMemo(() => {
    // Only add the theme-specific class, let next-themes handle the 'dark' class
    const adminClasses = isAdminRoute ? 'admin-theme' : 'main-theme';
    return adminClasses;
  }, [isAdminRoute]);

  return {
    colors,
    isAdminRoute,
    isDark,
    themeClasses,
    theme: currentTheme,
    systemTheme,
    userTheme: theme, // The user's selected theme preference
  };
}

export default useAdminTheme;
