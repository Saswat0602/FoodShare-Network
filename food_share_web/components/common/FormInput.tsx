'use client';

import { motion } from 'framer-motion';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { cn } from '../../lib/utils';
import { ReactNode, forwardRef } from 'react';

interface FormInputProps {
  label?: string;
  placeholder?: string;
  type?: string;
  value?: string;
  onChange?: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
  inputClassName?: string;
  rows?: number;
  autoComplete?: string;
  autoFocus?: boolean;
  maxLength?: number;
  minLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  id?: string;
  name?: string;
}

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({
    label,
    placeholder,
    type = 'text',
    value,
    onChange,
    error,
    required = false,
    disabled = false,
    icon,
    iconPosition = 'left',
    className,
    inputClassName,
    rows,
    autoComplete,
    autoFocus,
    maxLength,
    minLength,
    min,
    max,
    pattern,
    id,
    name,
  }, ref) => {
    const inputId = id || name || label?.toLowerCase().replace(/\s+/g, '-');

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={cn('space-y-1.5', className)}
      >
        {label && (
          <Label
            htmlFor={inputId}
            className={cn(
              'text-sm font-medium',
              required && "after:content-['*'] after:ml-0.5 after:text-red-500",
              disabled && 'text-muted-foreground'
            )}
          >
            {label}
          </Label>
        )}
        
        <div className="relative">
          {icon && iconPosition === 'left' && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
            >
              {icon}
            </motion.div>
          )}
          
          {type === 'textarea' ? (
            <motion.textarea
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
              id={inputId}
              name={name}
              placeholder={placeholder}
              value={value}
              onChange={(e) => onChange?.(e.target.value)}
              disabled={disabled}
              required={required}
              rows={rows || 3}
              maxLength={maxLength}
              minLength={minLength}
              autoFocus={autoFocus}
              className={cn(
                'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2',
                'text-sm ring-offset-background placeholder:text-muted-foreground',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                'disabled:cursor-not-allowed disabled:opacity-50',
                'transition-colors duration-200',
                error && 'border-red-500 focus-visible:ring-red-500',
                icon && iconPosition === 'left' && 'pl-10',
                icon && iconPosition === 'right' && 'pr-10',
                inputClassName
              )}
            />
          ) : (
            <Input
              ref={ref}
              id={inputId}
              name={name}
              type={type}
              placeholder={placeholder}
              value={value}
              onChange={(e) => onChange?.(e.target.value)}
              disabled={disabled}
              required={required}
              autoComplete={autoComplete}
              autoFocus={autoFocus}
              maxLength={maxLength}
              minLength={minLength}
              min={min}
              max={max}
              pattern={pattern}
              className={cn(
                'transition-colors duration-200',
                error && 'border-red-500 focus-visible:ring-red-500',
                icon && iconPosition === 'left' && 'pl-10',
                icon && iconPosition === 'right' && 'pr-10',
                inputClassName
              )}
            />
          )}
          
          {icon && iconPosition === 'right' && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
            >
              {icon}
            </motion.div>
          )}
        </div>
        
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm text-red-500"
          >
            {error}
          </motion.p>
        )}
      </motion.div>
    );
  }
);

FormInput.displayName = 'FormInput';

export default FormInput;
