'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface StatusOption {
  value: string;
  label: string;
  color?: string;
  count?: number;
}

export interface StatusFilterProps {
  value: string;
  onChange: (value: string) => void;
  options: StatusOption[];
  placeholder?: string;
  showCounts?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StatusFilter({
  value,
  onChange,
  options,
  placeholder = "All Statuses",
  showCounts = false,
  className = "",
  size = 'md'
}: StatusFilterProps) {
  const selectedOption = options.find(opt => opt.value === value);

  const sizeClasses = {
    sm: 'px-2 py-1.5 text-sm',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-3 text-base'
  };

  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`
          appearance-none w-full ${sizeClasses[size]} pr-8 
          border border-gray-300 rounded-lg bg-white
          focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
          transition-all duration-200 cursor-pointer
        `}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
            {showCounts && option.count !== undefined && ` (${option.count})`}
          </option>
        ))}
      </select>
      
      <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
      
      {selectedOption?.color && (
        <div 
          className="absolute left-2 top-1/2 transform -translate-y-1/2 w-2 h-2 rounded-full"
          style={{ backgroundColor: selectedOption.color }}
        />
      )}
    </div>
  );
}

export default StatusFilter;
