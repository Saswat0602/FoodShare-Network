'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '../../lib/utils';
import { DonationFilters } from '../../types/donations';

interface FilterOption {
  value: string;
  label: string;
  icon?: string;
}

interface DonationFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: DonationFilters) => void;
  initialFilters?: DonationFilters;
}

const CATEGORIES: FilterOption[] = [
  { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables', icon: '🍎' },
  { value: 'DAIRY_PRODUCTS', label: 'Dairy Products', icon: '🥛' },
  { value: 'BAKERY_ITEMS', label: 'Bakery Items', icon: '🍞' },
  { value: 'MEAT_SEAFOOD', label: 'Meat & Seafood', icon: '🐟' },
  { value: 'PREPARED_MEALS', label: 'Prepared Meals', icon: '🍽️' },
  { value: 'PACKAGED_FOODS', label: 'Packaged Foods', icon: '📦' },
  { value: 'BEVERAGES', label: 'Beverages', icon: '🥤' },
  { value: 'FROZEN_FOODS', label: 'Frozen Foods', icon: '❄️' },
  { value: 'GRAINS_CEREALS', label: 'Grains & Cereals', icon: '🌾' },
  { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices', icon: '🧂' },
  { value: 'OTHER', label: 'Other', icon: '📋' },
];

const URGENCY_LEVELS: FilterOption[] = [
  { value: 'LOW', label: 'Low', icon: '🟢' },
  { value: 'MEDIUM', label: 'Medium', icon: '🟡' },
  { value: 'HIGH', label: 'High', icon: '🟠' },
  { value: 'CRITICAL', label: 'Critical', icon: '🔴' },
];

const EXPIRY_STATUS_OPTIONS: FilterOption[] = [
  { value: 'not_expired', label: 'Not Expired', icon: '✅' },
  { value: 'expiring_soon', label: 'Expiring Soon', icon: '⏰' },
  { value: 'expired', label: 'Expired', icon: '❌' },
];

const TARGET_RECIPIENTS: FilterOption[] = [
  { value: 'individuals', label: 'Individuals', icon: '👤' },
  { value: 'charities', label: 'Charities', icon: '❤️' },
  { value: 'ngos', label: 'NGOs', icon: '🤝' },
  { value: 'social_workers', label: 'Social Workers', icon: '👥' },
];

const DIETARY_OPTIONS: FilterOption[] = [
  { value: 'vegan', label: 'Vegan', icon: '🌱' },
  { value: 'vegetarian', label: 'Vegetarian', icon: '🥕' },
  { value: 'organic', label: 'Organic', icon: '🌿' },
  { value: 'gluten-free', label: 'Gluten-Free', icon: '🌾' },
  { value: 'dairy-free', label: 'Dairy-Free', icon: '🥛' },
  { value: 'pesticide-free', label: 'Pesticide-Free', icon: '🧪' },
  { value: 'homemade', label: 'Homemade', icon: '🏠' },
];

const SORT_OPTIONS: FilterOption[] = [
  { value: 'publishedAt', label: 'Recently Published', icon: '📅' },
  { value: 'createdAt', label: 'Recently Created', icon: '➕' },
  { value: 'expiryDate', label: 'Expiry Date', icon: '⏰' },
  { value: 'urgency', label: 'Urgency Level', icon: '⚠️' },
  { value: 'distance', label: 'Distance', icon: '📍' },
];

const DonationFilterModal: React.FC<DonationFilterModalProps> = ({
  isOpen,
  onClose,
  onApplyFilters,
  initialFilters = {},
}) => {
  const [filters, setFilters] = useState<DonationFilters>(initialFilters);
  const [activeSection, setActiveSection] = useState<string>('basic');

  useEffect(() => {
    if (isOpen) {
      setFilters(initialFilters);
    }
  }, [isOpen, initialFilters]);

  const handleFilterChange = (key: keyof DonationFilters, value: string | boolean | number | undefined) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleArrayFilterChange = (key: keyof DonationFilters, value: string) => {
    setFilters(prev => {
      const currentArray = (prev[key] as string[]) || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      
      return {
        ...prev,
        [key]: newArray.length > 0 ? newArray : undefined,
      };
    });
  };

  const handleApplyFilters = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleResetFilters = () => {
    setFilters({});
  };

  const renderFilterSection = (title: string, sectionKey: string, children: React.ReactNode) => (
    <div className="border-b border-gray-200">
      <button
        className={cn(
          'w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors',
          activeSection === sectionKey && 'bg-green-50'
        )}
        onClick={() => setActiveSection(activeSection === sectionKey ? '' : sectionKey)}
      >
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {activeSection === sectionKey ? (
          <ChevronUp className="h-5 w-5 text-gray-500" />
        ) : (
          <ChevronDown className="h-5 w-5 text-gray-500" />
        )}
      </button>
      <AnimatePresence>
        {activeSection === sectionKey && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 pt-0">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderMultiSelectOptions = (options: FilterOption[], selectedValues: string[] = []) => (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
      {options.map(option => {
        const isSelected = selectedValues.includes(option.value);
        return (
          <button
            key={option.value}
            className={cn(
              'flex items-center space-x-2 p-3 rounded-lg border text-left transition-all hover:shadow-sm',
              isSelected
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
            )}
            onClick={() => handleArrayFilterChange('category', option.value)}
          >
            {option.icon && <span className="text-lg">{option.icon}</span>}
            <span className="text-sm font-medium flex-1">{option.label}</span>
            {isSelected && <Check className="h-4 w-4 text-green-600" />}
          </button>
        );
      })}
    </div>
  );

  const renderBasicFilters = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search
        </label>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
            placeholder="Search donations..."
            value={filters.search || ''}
            onChange={(e) => handleFilterChange('search', e.target.value || undefined)}
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Categories
        </label>
        {renderMultiSelectOptions(CATEGORIES, Array.isArray(filters.category) ? filters.category : [])}
      </div>

      {/* Urgency */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Urgency Level
        </label>
        {renderMultiSelectOptions(URGENCY_LEVELS, Array.isArray(filters.urgency) ? filters.urgency : [])}
      </div>

      {/* Free/Paid */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-3">
          <span className="text-lg">💰</span>
          <span className="text-sm font-medium text-gray-700">Free donations only</span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={filters.isFree || false}
            onChange={(e) => handleFilterChange('isFree', e.target.checked || undefined)}
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
        </label>
      </div>
    </div>
  );

  const renderAdvancedFilters = () => (
    <div className="space-y-6">
      {/* Expiry Status */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Expiry Status
        </label>
        <div className="space-y-2">
          {EXPIRY_STATUS_OPTIONS.map(option => (
            <label key={option.value} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name="expiryStatus"
                value={option.value}
                checked={filters.expiryStatus === option.value}
                onChange={(e) => handleFilterChange('expiryStatus', e.target.value as 'expired' | 'not_expired' | 'expiring_soon')}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
              />
              {option.icon && <span className="text-lg">{option.icon}</span>}
              <span className="text-sm font-medium text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Target Recipients */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Target Recipients
        </label>
        {renderMultiSelectOptions(TARGET_RECIPIENTS, filters.targetRecipients || [])}
      </div>

      {/* Dietary Info */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Dietary Information
        </label>
        {renderMultiSelectOptions(DIETARY_OPTIONS, filters.dietaryInfo || [])}
      </div>
    </div>
  );

  const renderSortingOptions = () => (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Sort By
        </label>
        <div className="space-y-2">
          {SORT_OPTIONS.map(option => (
            <label key={option.value} className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
              <input
                type="radio"
                name="sortBy"
                value={option.value}
                checked={filters.sortBy === option.value}
                onChange={(e) => handleFilterChange('sortBy', e.target.value as 'createdAt' | 'publishedAt' | 'expiryDate' | 'urgency' | 'distance')}
                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
              />
              {option.icon && <span className="text-lg">{option.icon}</span>}
              <span className="text-sm font-medium text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort Order */}
      <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-3">
          <span className="text-lg">📈</span>
          <span className="text-sm font-medium text-gray-700">Ascending order</span>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={filters.sortOrder === 'asc'}
            onChange={(e) => handleFilterChange('sortOrder', e.target.checked ? 'asc' : 'desc')}
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
        </label>
      </div>
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-20 backdrop-blur-sm transition-opacity" onClick={onClose} />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-4xl sm:max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Filter Donations</h2>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleResetFilters}
                className="text-sm text-green-600 hover:text-green-700 font-medium"
              >
                Reset
              </button>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="max-h-[60vh] overflow-y-auto">
            {renderFilterSection('Basic Filters', 'basic', renderBasicFilters())}
            {renderFilterSection('Advanced Filters', 'advanced', renderAdvancedFilters())}
            {renderFilterSection('Sorting Options', 'sorting', renderSortingOptions())}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              Cancel
            </button>
            <button
              onClick={handleApplyFilters}
              className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              Apply Filters
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DonationFilterModal;
