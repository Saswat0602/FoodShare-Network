'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import Card from '../common/Card';
import { cn } from '../../lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  color?: 'blue' | 'green' | 'orange' | 'purple' | 'red';
  isLoading?: boolean;
  className?: string;
}

const StatsCard = ({
  title,
  value,
  description,
  icon: Icon,
  trend,
  color = 'blue',
  isLoading = false,
  className,
}: StatsCardProps) => {
  const colorClasses = {
    blue: {
      icon: 'bg-blue-500/10 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
      trend: 'text-blue-600 dark:text-blue-400',
    },
    green: {
      icon: 'bg-green-500/10 dark:bg-green-900/20 text-green-600 dark:text-green-400',
      trend: 'text-green-600 dark:text-green-400',
    },
    orange: {
      icon: 'bg-orange-500/10 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400',
      trend: 'text-orange-600 dark:text-orange-400',
    },
    purple: {
      icon: 'bg-purple-500/10 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
      trend: 'text-purple-600 dark:text-purple-400',
    },
    red: {
      icon: 'bg-red-500/10 dark:bg-red-900/20 text-red-600 dark:text-red-400',
      trend: 'text-red-600 dark:text-red-400',
    },
  };

  if (isLoading) {
    return (
      <Card className={className}>
        <div className="animate-pulse space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-4 bg-muted rounded w-24"></div>
            <div className="h-8 w-8 bg-muted rounded"></div>
          </div>
          <div className="h-8 bg-muted rounded w-16"></div>
          <div className="h-3 bg-muted rounded w-32"></div>
        </div>
      </Card>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className={className}
    >
      <Card hover className="h-full">
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <motion.h3
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-sm font-medium text-muted-foreground"
            >
              {title}
            </motion.h3>
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className={cn(
                'p-2 rounded-lg',
                colorClasses[color].icon
              )}
            >
              <Icon className="h-4 w-4" />
            </motion.div>
          </div>

          {/* Value */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 400 }}
            className="text-2xl font-bold text-foreground"
          >
            {typeof value === 'number' ? value.toLocaleString() : value}
          </motion.div>

          {/* Description and Trend */}
          <div className="space-y-1">
            {description && (
              <motion.p
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xs text-muted-foreground"
              >
                {description}
              </motion.p>
            )}
            
            {trend && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-center gap-1 text-xs"
              >
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: 'spring' }}
                  className={cn(
                    'inline-flex items-center px-1.5 py-0.5 rounded-full font-medium',
                    trend.isPositive
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                  )}
                >
                  <motion.span
                    animate={{
                      rotate: trend.isPositive ? 0 : 180,
                    }}
                    transition={{ delay: 0.6 }}
                  >
                    ↗
                  </motion.span>
                  {Math.abs(trend.value)}%
                </motion.span>
                <span className="text-muted-foreground">{trend.label}</span>
              </motion.div>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export default StatsCard;
