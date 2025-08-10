'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { useTheme } from 'next-themes';
import { 
  mainLightColors, 
  mainDarkColors, 
  adminLightColors, 
  adminDarkColors 
} from '../lib/colors';

export function useAdminTheme() {
  const pathname = usePathname();
  const { theme, systemTheme } = useTheme();
  
  const isAdminRoute = pathname?.startsWith('/admin') || false;
  const currentTheme = theme === 'system' ? systemTheme : theme;
  const isDark = currentTheme === 'dark';
  
  const colors = useMemo(() => {
    if (isAdminRoute) {
      return isDark ? adminDarkColors : adminLightColors;
    }
    return isDark ? mainDarkColors : mainLightColors;
  }, [isAdminRoute, isDark]);

  const themeClasses = useMemo(() => {
    const baseClasses = isDark ? 'dark' : '';
    const adminClasses = isAdminRoute ? 'admin-theme' : 'main-theme';
    return `${baseClasses} ${adminClasses}`.trim();
  }, [isDark, isAdminRoute]);

  return {
    colors,
    isAdminRoute,
    isDark,
    themeClasses,
    theme: currentTheme,
  };
}

export default useAdminTheme;
