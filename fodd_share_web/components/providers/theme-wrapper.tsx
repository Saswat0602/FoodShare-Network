'use client';

import { useEffect } from 'react';
import useAdminTheme from '../../hooks/useAdminTheme';

interface ThemeWrapperProps {
  children: React.ReactNode;
}

export function ThemeWrapper({ children }: ThemeWrapperProps) {
  const { themeClasses } = useAdminTheme();

  useEffect(() => {
    // Apply theme classes to the document root
    const root = document.documentElement;
    
    // Remove all existing theme classes
    root.classList.remove('main-theme', 'admin-theme', 'dark');
    
    // Add current theme classes
    if (themeClasses) {
      const classes = themeClasses.split(' ').filter(Boolean);
      root.classList.add(...classes);
    }
  }, [themeClasses]);

  return <>{children}</>;
}

export default ThemeWrapper;
