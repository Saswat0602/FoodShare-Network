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
    
    // Remove existing theme classes but keep the 'dark' class from next-themes
    root.classList.remove('main-theme', 'admin-theme');
    
    // Add current theme classes (don't override 'dark' class from next-themes)
    if (themeClasses) {
      const classes = themeClasses.split(' ').filter(Boolean);
      classes.forEach(className => {
        if (className !== 'dark') { // Don't add dark class, let next-themes handle it
          root.classList.add(className);
        }
      });
    }
  }, [themeClasses]);

  return <>{children}</>;
}

export default ThemeWrapper;
