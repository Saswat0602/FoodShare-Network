'use client';

import { motion } from 'framer-motion';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';
import { ReactNode } from 'react';

interface ActionButtonProps {
  children: ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  fullWidth?: boolean;
}

const ActionButton = ({
  children,
  onClick,
  variant = 'default',
  size = 'default',
  disabled = false,
  loading = false,
  icon,
  className,
  type = 'button',
  fullWidth = false,
}: ActionButtonProps) => {
  return (
    <motion.div
      whileHover={{ scale: disabled || loading ? 1 : 1.02 }}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      className={cn(fullWidth && 'w-full')}
    >
      <Button
        onClick={onClick}
        variant={variant}
        size={size}
        disabled={disabled || loading}
        type={type}
        className={cn(
          'relative transition-all duration-200',
          fullWidth && 'w-full',
          loading && 'cursor-not-allowed',
          className
        )}
      >
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: 'linear',
              }}
              className="h-4 w-4 border-2 border-current border-t-transparent rounded-full"
            />
          </motion.div>
        )}
        
        <span className={cn('flex items-center gap-2', loading && 'opacity-0')}>
          {icon && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1 }}
            >
              {icon}
            </motion.span>
          )}
          {children}
        </span>
      </Button>
    </motion.div>
  );
};

export default ActionButton;
