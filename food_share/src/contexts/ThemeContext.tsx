import React, { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../redux/store';
import { setTheme } from '../redux/slices/uiSlice';
import { ThemeMode, getTheme, lightTheme, darkTheme } from '../styles/theme';
import { Theme } from '../types';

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
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

interface ThemeProviderProps {
  children: React.ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const dispatch = useDispatch();
  const systemColorScheme = useColorScheme();
  const storedThemeMode = useSelector((state: RootState) => (state as any).ui?.theme || 'light');
  
  const [themeMode, setThemeModeState] = useState<ThemeMode>(storedThemeMode);
  const [theme, setThemeState] = useState<Theme>(getTheme(storedThemeMode));

  // Update theme when theme mode changes
  useEffect(() => {
    const newTheme = getTheme(themeMode);
    setThemeState(newTheme);
    dispatch(setTheme(themeMode));
  }, [themeMode, dispatch]);

  // Handle system theme changes
  useEffect(() => {
    if (storedThemeMode === 'system' && systemColorScheme) {
      const systemTheme = systemColorScheme === 'dark' ? darkTheme : lightTheme;
      setThemeState(systemTheme);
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

  const value: ThemeContextType = {
    theme,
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