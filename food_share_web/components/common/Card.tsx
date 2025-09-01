'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card as ShadcnCard, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  title?: string;
  description?: string;
  hover?: boolean;
  clickable?: boolean;
  onClick?: () => void;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  shadow?: 'none' | 'sm' | 'md' | 'lg';
  style?: React.CSSProperties;
}

const Card = ({
  children,
  className,
  header,
  footer,
  title,
  description,
  hover = false,
  clickable = false,
  onClick,
  padding = 'md',
  shadow = 'md',
  style,
}: CardProps) => {
  const paddingClasses = {
    none: '',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6',
  };

  const shadowClasses = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
  };

  return (
    <motion.div
      whileHover={hover || clickable ? { y: -2 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className="w-full"
    >
      <ShadcnCard
        className={cn(
          'transition-colors duration-200 border border-border bg-card text-card-foreground',
          shadowClasses[shadow],
          hover && 'hover:shadow-lg',
          clickable && 'cursor-pointer hover:shadow-lg',
          className
        )}
        onClick={onClick}
        style={style}
      >
        {(header || title || description) && (
          <CardHeader className={cn(paddingClasses[padding])}>
            {header || (
              <div>
                {title && (
                  <motion.h3
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-lg font-semibold leading-none tracking-tight"
                  >
                    {title}
                  </motion.h3>
                )}
                {description && (
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-sm text-muted-foreground mt-1"
                  >
                    {description}
                  </motion.p>
                )}
              </div>
            )}
          </CardHeader>
        )}
        
        <CardContent className={cn(paddingClasses[padding])}>
          {children}
        </CardContent>
        
        {footer && (
          <div className={cn(paddingClasses[padding], 'border-t border-border pt-4')}>
            {footer}
          </div>
        )}
      </ShadcnCard>
    </motion.div>
  );
};

export default Card;
