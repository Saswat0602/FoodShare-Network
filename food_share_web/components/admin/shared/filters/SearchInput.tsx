'use client';

import React, { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  debounceMs = 300,
  className = "",
  size = 'md'
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);

  // Debounce the search input
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(localValue);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [localValue, onChange, debounceMs]);

  // Update local value when external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleClear = () => {
    setLocalValue('');
    onChange('');
  };

  const sizeClasses = {
    sm: 'pl-8 pr-8 py-1.5 text-sm',
    md: 'pl-10 pr-10 py-2 text-sm',
    lg: 'pl-12 pr-12 py-3 text-base'
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  };

  const iconPositions = {
    sm: 'left-2',
    md: 'left-3',
    lg: 'left-4'
  };

  const clearPositions = {
    sm: 'right-2',
    md: 'right-3',
    lg: 'right-4'
  };

  return (
    <div className={`relative ${className}`}>
      <Search className={`absolute ${iconPositions[size]} top-1/2 transform -translate-y-1/2 ${iconSizes[size]} text-gray-400`} />
      <input
        type="text"
        placeholder={placeholder}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        className={`
          w-full ${sizeClasses[size]} border border-gray-300 rounded-lg 
          focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
          transition-all duration-200 placeholder-gray-400
          ${className}
        `}
      />
      {localValue && (
        <button
          onClick={handleClear}
          className={`absolute ${clearPositions[size]} top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 transition-colors`}
        >
          <X className={iconSizes[size]} />
        </button>
      )}
    </div>
  );
}

export default SearchInput;
