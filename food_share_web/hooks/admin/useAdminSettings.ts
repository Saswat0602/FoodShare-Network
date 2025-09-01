'use client';

import { useState, useEffect, useCallback } from 'react';
import { completeAdminService } from '../../services/completeAdminService';

export interface SystemSetting {
  key: string;
  value: unknown;
  type: 'string' | 'number' | 'boolean' | 'json';
  category: string;
  description: string;
  required: boolean;
  defaultValue: unknown;
  updatedAt: string;
  updatedBy: string;
}

export interface SettingsCategory {
  name: string;
  label: string;
  description: string;
  settings: SystemSetting[];
}

export interface UseAdminSettingsReturn {
  // Settings data
  settings: SystemSetting[];
  categories: SettingsCategory[];
  loading: boolean;
  error: string | null;
  
  // Actions
  updateSetting: (key: string, value: unknown) => Promise<void>;
  resetSetting: (key: string) => Promise<void>;
  bulkUpdateSettings: (updates: Record<string, unknown>) => Promise<void>;
  refreshSettings: () => Promise<void>;
  
  // Categories management
  getSettingsByCategory: (category: string) => SystemSetting[];
  validateSetting: (key: string, value: unknown) => boolean;
  
  // Action states
  updateLoading: boolean;
  updateError: string | null;
}

export function useAdminSettings(): UseAdminSettingsReturn {
  const [settings, setSettings] = useState<SystemSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);

  // Group settings by category
  const categories: SettingsCategory[] = settings.reduce((acc, setting) => {
    const existingCategory = acc.find(cat => cat.name === setting.category);
    
    if (existingCategory) {
      existingCategory.settings.push(setting);
    } else {
      acc.push({
        name: setting.category,
        label: setting.category.charAt(0).toUpperCase() + setting.category.slice(1),
        description: `${setting.category} configuration settings`,
        settings: [setting]
      });
    }
    
    return acc;
  }, [] as SettingsCategory[]);

  // Load settings
  const refreshSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await completeAdminService.getSystemSettings();
      const settingsArray = Array.isArray(data) ? data : (data.settings as SystemSetting[]) || [];
      setSettings(settingsArray);
    } catch (err) {
      console.error('Failed to load settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  // Update individual setting
  const updateSetting = useCallback(async (key: string, value: unknown) => {
    try {
      setUpdateLoading(true);
      setUpdateError(null);
      
      await completeAdminService.updateSystemSetting(key, value);
      
      // Update local state
      setSettings(prev => prev.map(setting => 
        setting.key === key 
          ? { ...setting, value, updatedAt: new Date().toISOString() }
          : setting
      ));
    } catch (err) {
      console.error('Failed to update setting:', err);
      setUpdateError(err instanceof Error ? err.message : 'Failed to update setting');
      throw err;
    } finally {
      setUpdateLoading(false);
    }
  }, []);

  // Reset setting to default
  const resetSetting = useCallback(async (key: string) => {
    const setting = settings.find(s => s.key === key);
    if (!setting) return;
    
    await updateSetting(key, setting.defaultValue);
  }, [settings, updateSetting]);

  // Bulk update settings
  const bulkUpdateSettings = useCallback(async (updates: Record<string, unknown>) => {
    try {
      setUpdateLoading(true);
      setUpdateError(null);
      
      // Update all settings in parallel
      await Promise.all(
        Object.entries(updates).map(([key, value]) => 
          completeAdminService.updateSystemSetting(key, value)
        )
      );
      
      // Refresh settings from server
      await refreshSettings();
    } catch (err) {
      console.error('Failed to bulk update settings:', err);
      setUpdateError(err instanceof Error ? err.message : 'Failed to update settings');
      throw err;
    } finally {
      setUpdateLoading(false);
    }
  }, [refreshSettings]);

  // Get settings by category
  const getSettingsByCategory = useCallback((category: string): SystemSetting[] => {
    return settings.filter(setting => setting.category === category);
  }, [settings]);

  // Validate setting value
  const validateSetting = useCallback((key: string, value: unknown): boolean => {
    const setting = settings.find(s => s.key === key);
    if (!setting) return false;

    // Type validation
    switch (setting.type) {
      case 'string':
        return typeof value === 'string';
      case 'number':
        return typeof value === 'number' && !isNaN(value);
      case 'boolean':
        return typeof value === 'boolean';
      case 'json':
        try {
          if (typeof value === 'string') {
            JSON.parse(value);
          }
          return true;
        } catch {
          return false;
        }
      default:
        return true;
    }
  }, [settings]);

  // Initial load
  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return {
    settings,
    categories,
    loading,
    error,
    updateSetting,
    resetSetting,
    bulkUpdateSettings,
    refreshSettings,
    getSettingsByCategory,
    validateSetting,
    updateLoading,
    updateError
  };
}

export default useAdminSettings;
