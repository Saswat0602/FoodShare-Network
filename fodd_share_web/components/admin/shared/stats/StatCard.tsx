'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, LucideIcon } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string | number;
  formattedValue?: string;
  icon?: LucideIcon | React.ReactNode;
  color?: string;
  trend?: {
    value: number;
    label: string;
    direction: 'up' | 'down' | 'stable';
  };
  subtitle?: string;
  loading?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StatCard({
  title,
  value,
  formattedValue,
  icon,
  color = '#3B82F6',
  trend,
  subtitle,
  loading = false,
  className = "",
  size = 'md'
}: StatCardProps) {
  const sizeConfig = {
    sm: {
      padding: 'p-4',
      iconSize: 'h-8 w-8',
      valueText: 'text-xl',
      titleText: 'text-xs',
      iconPadding: 'p-2'
    },
    md: {
      padding: 'p-6',
      iconSize: 'h-10 w-10',
      valueText: 'text-2xl',
      titleText: 'text-sm',
      iconPadding: 'p-2'
    },
    lg: {
      padding: 'p-8',
      iconSize: 'h-12 w-12',
      valueText: 'text-3xl',
      titleText: 'text-base',
      iconPadding: 'p-3'
    }
  };

  const config = sizeConfig[size];

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm border border-gray-200 ${config.padding} animate-pulse ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <div className={`${config.iconSize} bg-gray-200 rounded-lg`}></div>
          <div className="w-16 h-4 bg-gray-200 rounded"></div>
        </div>
        <div className="w-20 h-8 bg-gray-200 rounded mb-2"></div>
        <div className="w-24 h-4 bg-gray-200 rounded"></div>
      </div>
    );
  }

  const getTrendIcon = () => {
    switch (trend?.direction) {
      case 'up':
        return <TrendingUp className="h-3 w-3" />;
      case 'down':
        return <TrendingDown className="h-3 w-3" />;
      case 'stable':
        return <Minus className="h-3 w-3" />;
      default:
        return null;
    }
  };

  const getTrendColor = () => {
    switch (trend?.direction) {
      case 'up':
        return 'text-green-600 bg-green-50';
      case 'down':
        return 'text-red-600 bg-red-50';
      case 'stable':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const renderIcon = () => {
    if (React.isValidElement(icon)) {
      return icon;
    }
    
    if (typeof icon === 'function') {
      const IconComponent = icon as LucideIcon;
      return <IconComponent className={`${config.iconSize.split(' ')[0]} ${config.iconSize.split(' ')[1]}`} />;
    }
    
    if (typeof icon === 'string') {
      return <span className="text-2xl">{icon}</span>;
    }
    
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className={`bg-white rounded-lg shadow-sm border border-gray-200 ${config.padding} hover:shadow-md transition-all duration-200 ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        {icon && (
          <div 
            className={`${config.iconPadding} rounded-lg`}
            style={{ backgroundColor: `${color}20` }}
          >
            <div style={{ color }}>{renderIcon()}</div>
          </div>
        )}
        
        {trend && (
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getTrendColor()}`}>
            {getTrendIcon()}
            <span>
              {trend.direction === 'up' ? '+' : trend.direction === 'down' ? '' : ''}
              {trend.value}%
            </span>
          </div>
        )}
      </div>
      
      <div className="mb-2">
        <div 
          className={`${config.valueText} font-bold`}
          style={{ color }}
        >
          {formattedValue || value.toLocaleString()}
        </div>
      </div>
      
      <div>
        <div className={`${config.titleText} font-medium text-gray-700 mb-1`}>
          {title}
        </div>
        
        {subtitle && (
          <div className="text-xs text-gray-500">
            {subtitle}
          </div>
        )}
        
        {trend && (
          <div className="text-xs text-gray-500 mt-1">
            {trend.label}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default StatCard;
