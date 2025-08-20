'use client';

import React from 'react';
import { motion, Variants } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { JumboStat } from '../../types/admin';
import { enhancedAdminService } from '../../services/enhancedAdminService';

interface JumboStatsGridProps {
  stats: JumboStat[];
  isLoading?: boolean;
  className?: string;
}

const JumboStatsGrid: React.FC<JumboStatsGridProps> = ({
  stats,
  isLoading = false,
  className = ''
}) => {
  if (isLoading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="bg-card rounded-xl shadow-sm border border-border p-6 animate-pulse">
            <div className="flex items-center justify-between mb-4">
              <div className="w-8 h-8 bg-muted rounded-lg"></div>
              <div className="w-16 h-4 bg-muted rounded"></div>
            </div>
            <div className="w-20 h-8 bg-muted rounded mb-2"></div>
            <div className="w-24 h-4 bg-muted rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        ease: [0.04, 0.62, 0.23, 0.98],
      }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}
    >
      {stats.map((rawStat, index) => {
        const stat: JumboStat = {
          title: (rawStat.title as string) ?? (rawStat.label as string) ?? '',
          label: (rawStat.label as string) ?? '',
          value: (rawStat.value as number) ?? 0,
          formattedValue: (rawStat.formattedValue as string) ?? String(rawStat.value ?? ''),
          color: (rawStat.color as string) ?? '#111827',
          icon: rawStat.icon,
          subtitle: rawStat.subtitle,
          trend: rawStat.trend as JumboStat['trend'],
          comparison: rawStat.comparison as JumboStat['comparison'],
        };
        const comparison = stat.comparison && typeof stat.comparison.change === 'number' && typeof stat.comparison.changePercent === 'number' && stat.comparison.trend
          ? enhancedAdminService.formatComparisonValue({
              change: stat.comparison.change,
              changePercent: stat.comparison.changePercent,
              trend: stat.comparison.trend,
            })
          : null;
        
        return (
          <motion.div
            key={`${stat.label}-${index}`}
            variants={itemVariants}
            whileHover={{ 
              scale: 1.02,
              transition: { duration: 0.2 }
            }}
            className="bg-card rounded-xl shadow-sm border border-border p-6 hover:shadow-lg transition-all duration-300"
          >
            {/* Header with Icon and Trend */}
            <div className="flex items-center justify-between mb-4">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center text-xl"
                style={{ backgroundColor: `${stat.color}20` }}
              >
                {(() => {
                  try {
                    if (!stat.icon) return null;
                    // If icon is a React component/function
                    if (typeof stat.icon === 'function' || typeof stat.icon === 'object') {
                      // @ts-expect-error - runtime icon component
                      return React.createElement(stat.icon, { className: 'w-6 h-6', style: { color: stat.color } });
                    }
                    // If icon is a string (emoji or name)
                    if (typeof stat.icon === 'string') {
                      return <span aria-hidden>{stat.icon}</span>;
                    }
                  } catch {
                    // Fallback silently if icon rendering fails
                    return null;
                  }
                  return null;
                })()}
              </div>
              
              {comparison && (
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${comparison.color} bg-opacity-10`}>
                  {stat.trend?.direction === 'up' && <TrendingUp className="h-3 w-3" />}
                  {stat.trend?.direction === 'down' && <TrendingDown className="h-3 w-3" />}
                  {stat.trend?.direction === 'stable' && <Minus className="h-3 w-3" />}
                  <span>{comparison.text}</span>
                </div>
              )}
            </div>

            {/* Main Value */}
            <div className="mb-2">
              <div 
                className="text-3xl font-bold"
                style={{ color: stat.color }}
              >
                {stat.formattedValue}
              </div>
            </div>

            {/* Label and Subtitle */}
            <div>
              <div className="text-sm font-medium text-foreground mb-1">
                {stat.label}
              </div>
              
              {stat.subtitle && (
                <div className="text-xs text-muted-foreground">
                  {stat.subtitle}
                </div>
              )}
              
              {comparison && stat.comparison && (
                <div className="text-xs text-muted-foreground mt-1">
                  vs. previous period: {stat.comparison.previous.toLocaleString()}
                </div>
              )}
            </div>

            {/* Progress Bar for Percentage Metrics */}
            {stat.label?.toLowerCase().includes('rate') && Number(stat.value) <= 100 && (
              <div className="mt-4">
                <div className="w-full bg-muted rounded-full h-2">
                  <motion.div
                    className="h-2 rounded-full"
                    style={{ backgroundColor: stat.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${stat.value}%` }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                </div>
              </div>
            )}
          </motion.div>
        );
      })}
    </motion.div>
  );
};

export default JumboStatsGrid;
