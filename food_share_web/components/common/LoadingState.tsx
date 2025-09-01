'use client';

import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface LoadingStateProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'spinner' | 'dots' | 'bars' | 'pulse';
  text?: string;
  className?: string;
  color?: 'primary' | 'secondary' | 'muted';
  fullScreen?: boolean;
}

const LoadingState = ({
  size = 'md',
  variant = 'spinner',
  text,
  className,
  color = 'primary',
  fullScreen = false,
}: LoadingStateProps) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const colorClasses = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    muted: 'text-muted-foreground',
  };

  const renderSpinner = () => (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{
        duration: 1,
        repeat: Infinity,
        ease: 'linear',
      }}
      className={cn(
        'border-2 border-current border-t-transparent rounded-full',
        sizeClasses[size],
        colorClasses[color]
      )}
    />
  );

  const renderDots = () => (
    <div className="flex space-x-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.2,
          }}
          className={cn(
            'rounded-full bg-current',
            size === 'sm' ? 'w-1 h-1' : size === 'md' ? 'w-2 h-2' : size === 'lg' ? 'w-3 h-3' : 'w-4 h-4',
            colorClasses[color]
          )}
        />
      ))}
    </div>
  );

  const renderBars = () => (
    <div className="flex space-x-1 items-end">
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          animate={{
            scaleY: [1, 2, 1],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.1,
          }}
          className={cn(
            'bg-current origin-bottom',
            size === 'sm' ? 'w-0.5 h-2' : size === 'md' ? 'w-1 h-4' : size === 'lg' ? 'w-1.5 h-6' : 'w-2 h-8',
            colorClasses[color]
          )}
        />
      ))}
    </div>
  );

  const renderPulse = () => (
    <motion.div
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.5, 1, 0.5],
      }}
      transition={{
        duration: 1.5,
        repeat: Infinity,
      }}
      className={cn(
        'rounded-full bg-current',
        sizeClasses[size],
        colorClasses[color]
      )}
    />
  );

  const renderLoader = () => {
    switch (variant) {
      case 'dots':
        return renderDots();
      case 'bars':
        return renderBars();
      case 'pulse':
        return renderPulse();
      default:
        return renderSpinner();
    }
  };

  const content = (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={cn(
        'flex flex-col items-center justify-center space-y-2',
        fullScreen ? 'fixed inset-0 bg-background/80 backdrop-blur-sm z-50' : '',
        className
      )}
    >
      {renderLoader()}
      {text && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={cn('text-sm', colorClasses[color])}
        >
          {text}
        </motion.p>
      )}
    </motion.div>
  );

  return content;
};

export default LoadingState;
