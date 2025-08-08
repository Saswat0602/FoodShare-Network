'use client';

import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';
import { ReactNode } from 'react';

interface StatusBadgeProps {
  status: string;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  className?: string;
  pulse?: boolean;
}

const StatusBadge = ({
  status,
  variant = 'default',
  size = 'md',
  icon,
  className,
  pulse = false,
}: StatusBadgeProps) => {
  const getVariantClasses = (variant: string) => {
    const variants = {
      default: 'bg-gray-100 text-gray-700 border-gray-200',
      success: 'bg-green-100 text-green-700 border-green-200',
      warning: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      error: 'bg-red-100 text-red-700 border-red-200',
      info: 'bg-blue-100 text-blue-700 border-blue-200',
    };
    return variants[variant as keyof typeof variants] || variants.default;
  };

  const getStatusVariant = (status: string): string => {
    const statusMappings: { [key: string]: string } = {
      // Donation statuses
      active: 'success',
      pending: 'warning',
      completed: 'success',
      cancelled: 'error',
      expired: 'error',
      
      // Claim statuses
      approved: 'success',
      rejected: 'error',
      confirmed: 'info',
      
      // Pickup statuses
      scheduled: 'info',
      'in-progress': 'warning',
      assigned: 'info',
      'en-route': 'warning',
      
      // General statuses
      available: 'success',
      unavailable: 'error',
      online: 'success',
      offline: 'error',
      verified: 'success',
      unverified: 'warning',
    };
    
    return statusMappings[status.toLowerCase()] || 'default';
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  const actualVariant = variant === 'default' ? getStatusVariant(status) : variant;

  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        'transition-all duration-200',
        getVariantClasses(actualVariant),
        sizeClasses[size],
        className
      )}
    >
      {pulse && (
        <motion.span
          animate={{
            scale: [1, 1.2, 1],
            opacity: [1, 0.7, 1],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
          className={cn(
            'w-2 h-2 rounded-full',
            actualVariant === 'success' ? 'bg-green-500' :
            actualVariant === 'warning' ? 'bg-yellow-500' :
            actualVariant === 'error' ? 'bg-red-500' :
            actualVariant === 'info' ? 'bg-blue-500' :
            'bg-gray-500'
          )}
        />
      )}
      
      {icon && (
        <motion.span
          initial={{ rotate: -10 }}
          animate={{ rotate: 0 }}
          transition={{ delay: 0.1 }}
          className="flex-shrink-0"
        >
          {icon}
        </motion.span>
      )}
      
      <span className="capitalize">{status}</span>
    </motion.span>
  );
};

export default StatusBadge;
