'use client';

import React, { useState } from 'react';
import { Calendar, ChevronDown, Clock, Filter } from 'lucide-react';
import { TimePeriod } from '../../types/admin';
import { enhancedAdminService } from '../../services/enhancedAdminService';

interface TimePeriodFilterProps {
  selectedPeriod: TimePeriod;
  onPeriodChange: (period: TimePeriod) => void;
  customStartDate?: string;
  customEndDate?: string;
  onCustomDateChange?: (startDate: string, endDate: string) => void;
  showCustomRange?: boolean;
  className?: string;
}

const TimePeriodFilter: React.FC<TimePeriodFilterProps> = ({
  selectedPeriod,
  onPeriodChange,
  customStartDate,
  customEndDate,
  onCustomDateChange,
  showCustomRange = true,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [tempStartDate, setTempStartDate] = useState(customStartDate || '');
  const [tempEndDate, setTempEndDate] = useState(customEndDate || '');

  const timePeriods = [
    { value: TimePeriod.TODAY, label: 'Today', icon: '📅' },
    { value: TimePeriod.YESTERDAY, label: 'Yesterday', icon: '📆' },
    { value: TimePeriod.LAST_7_DAYS, label: 'Last 7 Days', icon: '📊' },
    { value: TimePeriod.LAST_30_DAYS, label: 'Last 30 Days', icon: '📈' },
    { value: TimePeriod.LAST_3_MONTHS, label: 'Last 3 Months', icon: '📉' },
    { value: TimePeriod.LAST_6_MONTHS, label: 'Last 6 Months', icon: '📋' },
    { value: TimePeriod.LAST_YEAR, label: 'Last Year', icon: '📊' },
    { value: TimePeriod.ALL_TIME, label: 'All Time', icon: '🌍' }
  ];

  const handlePeriodSelect = (period: TimePeriod) => {
    if (period === TimePeriod.ALL_TIME && showCustomRange) {
      setShowCustomInput(true);
    } else {
      onPeriodChange(period);
      setIsOpen(false);
      setShowCustomInput(false);
    }
  };

  const handleCustomDateApply = () => {
    if (tempStartDate && tempEndDate && onCustomDateChange) {
      onCustomDateChange(tempStartDate, tempEndDate);
      setShowCustomInput(false);
      setIsOpen(false);
    }
  };

  const getSelectedLabel = () => {
    if (customStartDate && customEndDate) {
      return enhancedAdminService.formatDateRange(customStartDate, customEndDate);
    }
    return enhancedAdminService.getTimePeriodLabel(selectedPeriod);
  };

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg shadow-sm hover:bg-muted focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-200"
      >
        <Clock className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-medium text-foreground">
          {getSelectedLabel()}
        </span>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-card border border-border rounded-lg shadow-lg z-[9999] max-h-80 overflow-y-auto">
          <div className="p-2">
            <div className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              <Filter className="h-3 w-3" />
              Time Period
            </div>
            
            {!showCustomInput ? (
              <div className="space-y-1">
                {timePeriods.map((period) => (
                  <button
                    key={period.value}
                    onClick={() => handlePeriodSelect(period.value)}
                    className={`w-full flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors duration-150 ${
                      selectedPeriod === period.value
                        ? 'bg-primary text-on-primary'
                        : 'text-foreground hover:bg-muted'
                    }`}
                  >
                    <span className="text-base">{period.icon}</span>
                    <span>{period.label}</span>
                  </button>
                ))}
                
                {showCustomRange && (
                  <button
                    onClick={() => setShowCustomInput(true)}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm text-foreground hover:bg-muted rounded-md transition-colors duration-150"
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Custom Range</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3 p-3">
                <div className="text-sm font-medium text-foreground">Custom Date Range</div>
                
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={tempStartDate}
                      onChange={(e) => setTempStartDate(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-xs font-medium text-muted-foreground mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={tempEndDate}
                      onChange={(e) => setTempEndDate(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-input text-foreground"
                    />
                  </div>
                </div>
                
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={() => setShowCustomInput(false)}
                    className="flex-1 px-3 py-2 text-sm text-muted-foreground border border-border rounded-md hover:bg-muted transition-colors duration-150"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCustomDateApply}
                    disabled={!tempStartDate || !tempEndDate}
                    className="flex-1 px-3 py-2 text-sm bg-primary text-on-primary rounded-md hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
                  >
                    Apply
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TimePeriodFilter;
