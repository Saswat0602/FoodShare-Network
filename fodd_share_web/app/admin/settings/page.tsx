'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, 
  Shield, 
  Bell, 
  Mail, 
  Database, 
  Users, 
  Save,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  RotateCcw
} from 'lucide-react';
import { useAdminSettings, SystemSetting } from '../../../hooks/admin/useAdminSettings';

export default function AdminSettings() {
  const {
    settings,
    categories,
    loading,
    error,
    updateSetting,
    resetSetting,
    refreshSettings,
    validateSetting,
    updateLoading,
    updateError
  } = useAdminSettings();

  const [activeCategory, setActiveCategory] = useState('general');
  const [localChanges, setLocalChanges] = useState<Record<string, string | number | boolean>>({});

  const categoryIcons = {
    general: Settings,
    security: Shield,
    notifications: Bell,
    email: Mail,
    database: Database,
    users: Users
  };

  const filteredSettings = settings.filter(setting => setting.category === activeCategory);
  const hasChanges = Object.keys(localChanges).length > 0;

  const handleSettingChange = (settingId: string, newValue: string | number | boolean) => {
    if (!validateSetting(settingId, newValue)) {
      return;
    }
    
    setLocalChanges(prev => ({
      ...prev,
      [settingId]: newValue
    }));
  };

  const handleSave = async () => {
    try {
      for (const [key, value] of Object.entries(localChanges)) {
        await updateSetting(key, value);
      }
      setLocalChanges({});
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  };

  const handleReset = async (settingId: string) => {
    try {
      await resetSetting(settingId);
      setLocalChanges(prev => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { [settingId]: _, ...rest } = prev;
        return rest;
      });
    } catch (error) {
      console.error('Failed to reset setting:', error);
    }
  };

  const handleResetAll = () => {
    setLocalChanges({});
  };



  const getSettingValue = (setting: SystemSetting) => {
    return localChanges[setting.key] !== undefined ? localChanges[setting.key] : setting.value;
  };

  const renderSettingInput = (setting: SystemSetting) => {
    const value = getSettingValue(setting);
    const commonClasses = "w-full px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground";

    switch (setting.type) {
      case 'string':
        return (
          <input
            type="text"
            value={String(value || '')}
            onChange={(e) => handleSettingChange(setting.key, e.target.value)}
            className={commonClasses}
            required={setting.required}
          />
        );
      
      case 'number':
        return (
          <input
            type="number"
            value={Number(value) || 0}
            onChange={(e) => handleSettingChange(setting.key, parseInt(e.target.value))}
            className={commonClasses}
            required={setting.required}
          />
        );
      
      case 'boolean':
        return (
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(value)}
              onChange={(e) => handleSettingChange(setting.key, e.target.checked)}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm text-gray-700">
              {value ? 'Enabled' : 'Disabled'}
            </span>
          </label>
        );
      
      case 'json':
        return (
          <textarea
            value={typeof value === 'string' ? value : JSON.stringify(value, null, 2)}
            onChange={(e) => {
              try {
                const jsonValue = JSON.parse(e.target.value);
                handleSettingChange(setting.key, jsonValue);
              } catch {
                handleSettingChange(setting.key, e.target.value);
              }
            }}
            className={`${commonClasses} font-mono text-sm`}
            rows={4}
            required={setting.required}
          />
        );
      
      default:
        return (
          <input
            type="text"
            value={String(value || '')}
            onChange={(e) => handleSettingChange(setting.key, e.target.value)}
            className={commonClasses}
            required={setting.required}
          />
        );
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-medium text-destructive mb-2">Failed to Load Settings</h3>
          <p className="text-destructive mb-4">{error}</p>
          <button
            onClick={refreshSettings}
            className="px-4 py-2 bg-destructive text-destructive-foreground rounded-lg hover:bg-destructive/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">System Settings</h1>
          <p className="text-muted-foreground mt-1">
            Configure your FoodShare platform settings
          </p>
        </div>
        
        {hasChanges && (
          <div className="flex items-center gap-3">
            <button
              onClick={handleResetAll}
              className="flex items-center gap-2 px-4 py-2 border border-border text-foreground rounded-lg hover:bg-muted transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Discard Changes
            </button>
            
            <button
              onClick={handleSave}
              disabled={updateLoading}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {updateLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Changes indicator */}
      {hasChanges && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 dark:bg-yellow-900/20 dark:border-yellow-800"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            <div>
              <p className="font-medium text-yellow-800 dark:text-yellow-200">Unsaved Changes</p>
              <p className="text-sm text-yellow-700 dark:text-yellow-300">
                You have {Object.keys(localChanges).length} unsaved changes. Don&apos;t forget to save your settings.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Update Error */}
      {updateError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-destructive/10 border border-destructive/20 rounded-lg p-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            <div>
              <p className="font-medium text-destructive">Save Failed</p>
              <p className="text-sm text-destructive">{updateError}</p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <div className="bg-card rounded-lg shadow-sm border border-border p-6">
          <h2 className="text-lg font-semibold text-foreground mb-4">Categories</h2>
          
          <nav className="space-y-2">
            {categories.map((category) => {
              const Icon = categoryIcons[category.name as keyof typeof categoryIcons] || Settings;
              const isActive = activeCategory === category.name;
              
              return (
                <button
                  key={category.name}
                  onClick={() => setActiveCategory(category.name)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    isActive
                      ? 'bg-primary text-on-primary'
                      : 'text-foreground hover:bg-muted'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{category.label}</span>
                  <span className="ml-auto text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">
                    {category.settings.length}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Settings Panel */}
        <div className="lg:col-span-3 bg-card rounded-lg shadow-sm border border-border">
          <div className="p-6 border-b border-border">
            <h2 className="text-lg font-semibold text-foreground">
              {categories.find(cat => cat.name === activeCategory)?.label} Settings
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {categories.find(cat => cat.name === activeCategory)?.description}
            </p>
          </div>
          
          <div className="p-6 space-y-6">
            {filteredSettings.length > 0 ? (
              filteredSettings.map((setting, index) => (
                <motion.div
                  key={setting.key}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="space-y-3 p-4 border border-border rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-foreground">
                        {setting.key}
                        {setting.required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                        <span className="ml-2 px-2 py-1 bg-info/20 text-info text-xs rounded-full">
                          {setting.type}
                        </span>
                      </label>
                      <p className="text-sm text-muted-foreground mt-1">
                        {setting.description}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => handleReset(setting.key)}
                      className="flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      title="Reset to default"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  </div>
                  
                  <div className="mt-2">
                    {renderSettingInput(setting)}
                  </div>
                  
                  {(localChanges[setting.key] !== undefined || getSettingValue(setting) !== setting.defaultValue) && (
                    <div className="flex items-center gap-2 text-sm text-success">
                      <CheckCircle className="w-3 h-3" />
                      {localChanges[setting.key] !== undefined ? 'Modified (unsaved)' : 'Modified from default'}
                    </div>
                  )}
                  
                  {setting.defaultValue !== undefined && (
                    <div className="text-xs text-muted-foreground">
                      Default: {typeof setting.defaultValue === 'object' 
                        ? JSON.stringify(setting.defaultValue) 
                        : String(setting.defaultValue)
                      }
                    </div>
                  )}
                </motion.div>
              ))
            ) : (
              <div className="text-center py-12">
                <Settings className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">
                  No settings available
                </h3>
                <p className="text-muted-foreground">
                  This category doesn&apos;t have any configurable settings yet.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}