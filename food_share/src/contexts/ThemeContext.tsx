import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { setTheme } from '../redux/slices/uiSlice';
import { ThemeMode, getTheme, lightTheme, darkTheme } from '../styles/theme';
import { Theme } from '../types';
import { logger } from '../utils/logger';

// Helper function to validate theme structure
const validateTheme = (theme: any): Theme => {
  if (!theme || !theme.colors || !theme.colors.background) {
    logger.warn('Invalid theme structure, using light theme as fallback');
    return getTheme('light');
  }
  return theme;
};

interface ThemeContextType {
  theme: Theme;
  themeMode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    // Provide a default theme to prevent crashes
    logger.warn('useTheme must be used within a ThemeProvider, using default theme');
    return {
      theme: validateTheme(getTheme('light')),
      themeMode: 'light' as ThemeMode,
      isDark: false,
      toggleTheme: () => {},
      setThemeMode: () => {},
    };
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const dispatch = useDispatch();
  const systemColorScheme = useColorScheme();
  const storedThemeMode = useSelector((state: RootState) => {
    try {
      return (state as any).ui?.theme || 'light';
    } catch (error) {
      logger.warn('Error accessing Redux store, using light theme as fallback:', error);
      return 'light';
    }
  });
  
  const [themeMode, setThemeModeState] = useState<ThemeMode>(storedThemeMode);
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      return validateTheme(getTheme(storedThemeMode));
    } catch (error) {
      logger.warn('Error initializing theme, using light theme as fallback:', error);
      return validateTheme(getTheme('light'));
    }
  });

  // Update theme when theme mode changes
  useEffect(() => {
    try {
      const newTheme = validateTheme(getTheme(themeMode));
      setThemeState(newTheme);
      try {
        dispatch(setTheme(themeMode));
      } catch (dispatchError) {
        logger.warn('Error dispatching theme change:', dispatchError);
      }
    } catch (error) {
      logger.warn('Error updating theme, using light theme as fallback:', error);
      setThemeState(validateTheme(getTheme('light')));
    }
  }, [themeMode, dispatch]);

  // Handle system theme changes
  useEffect(() => {
    try {
      if (storedThemeMode === 'system' && systemColorScheme) {
        const systemTheme = validateTheme(systemColorScheme === 'dark' ? darkTheme : lightTheme);
        setThemeState(systemTheme);
      }
    } catch (error) {
      logger.warn('Error handling system theme change:', error);
    }
  }, [systemColorScheme, storedThemeMode]);

  const toggleTheme = () => {
    const newMode: ThemeMode = themeMode === 'light' ? 'dark' : 'light';
    setThemeModeState(newMode);
  };

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
  };

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');

  // Ensure theme is always valid
  const safeTheme = validateTheme(theme);
  
  const value: ThemeContextType = {
    theme: safeTheme,
    themeMode,
    isDark,
    toggleTheme,
    setThemeMode,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}; 