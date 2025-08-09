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
  Eye,
  EyeOff,
  RotateCcw
} from 'lucide-react';
import { useAdminSettings } from '../../../hooks/admin/useAdminSettings';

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
  const [showSensitive, setShowSensitive] = useState<Record<string, boolean>>({});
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

  const toggleSensitiveVisibility = (settingId: string) => {
    setShowSensitive(prev => ({
      ...prev,
      [settingId]: !prev[settingId]
    }));
  };

  const getSettingValue = (setting: { key: string; value: string | number | boolean }) => {
    return localChanges[setting.key] !== undefined ? localChanges[setting.key] : setting.value;
  };

  const renderSettingInput = (setting: any) => {
    const value = getSettingValue(setting);
    const commonClasses = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent";

    switch (setting.type) {
      case 'string':
        return (
          <input
            type="text"
            value={value || ''}
            onChange={(e) => handleSettingChange(setting.key, e.target.value)}
            className={commonClasses}
            required={setting.required}
          />
        );
      
      case 'number':
        return (
          <input
            type="number"
            value={value || 0}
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
              checked={value || false}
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
            value={value || ''}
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
          <RefreshCw className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-red-800 mb-2">Failed to Load Settings</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={refreshSettings}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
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
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-gray-600 mt-1">
            Configure your FoodShare platform settings
          </p>
        </div>
        
        {hasChanges && (
          <div className="flex items-center gap-3">
            <button
              onClick={handleResetAll}
              className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Discard Changes
            </button>
            
            <button
              onClick={handleSave}
              disabled={updateLoading}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
          className="bg-yellow-50 border border-yellow-200 rounded-lg p-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <div>
              <p className="font-medium text-yellow-800">Unsaved Changes</p>
              <p className="text-sm text-yellow-700">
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
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <div>
              <p className="font-medium text-red-800">Save Failed</p>
              <p className="text-sm text-red-700">{updateError}</p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Categories</h2>
          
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
                      ? 'bg-primary text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{category.label}</span>
                  <span className="ml-auto text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                    {category.settings.length}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Settings Panel */}
        <div className="lg:col-span-3 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              {categories.find(cat => cat.name === activeCategory)?.label} Settings
            </h2>
            <p className="text-sm text-gray-600 mt-1">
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
                  className="space-y-3 p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <label className="block text-sm font-medium text-gray-900">
                        {setting.key}
                        {setting.required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                        <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                          {setting.type}
                        </span>
                      </label>
                      <p className="text-sm text-gray-600 mt-1">
                        {setting.description}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => handleReset(setting.key)}
                      className="flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:text-gray-800 transition-colors"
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
                    <div className="flex items-center gap-2 text-sm text-blue-600">
                      <CheckCircle className="w-3 h-3" />
                      {localChanges[setting.key] !== undefined ? 'Modified (unsaved)' : 'Modified from default'}
                    </div>
                  )}
                  
                  {setting.defaultValue !== undefined && (
                    <div className="text-xs text-gray-500">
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
                <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No settings available
                </h3>
                <p className="text-gray-600">
                  This category doesn't have any configurable settings yet.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}