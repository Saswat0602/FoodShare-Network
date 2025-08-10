'use client';

import { cn } from '../../lib/utils';

interface ThemeSkeletonProps {
  className?: string;
  variant?: 'default' | 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
  children?: React.ReactNode;
}

export function ThemeSkeleton({ 
  className, 
  variant = 'default',
  width,
  height,
  children,
  ...props 
}: ThemeSkeletonProps) {
  const baseClasses = 'animate-pulse bg-muted';
  
  const variantClasses = {
    default: 'rounded-md',
    text: 'rounded-sm h-4',
    circular: 'rounded-full',
    rectangular: 'rounded-none',
  };

  const style = {
    ...(width && { width: typeof width === 'number' ? `${width}px` : width }),
    ...(height && { height: typeof height === 'number' ? `${height}px` : height }),
  };

  return (
    <div
      className={cn(
        baseClasses,
        variantClasses[variant],
        className
      )}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
}

// Specific skeleton components for common use cases
export function CardSkeleton({ className, ...props }: { className?: string }) {
  return (
    <div className={cn('bg-card rounded-lg border border-border p-4', className)} {...props}>
      <div className="space-y-3">
        <ThemeSkeleton className="h-4 w-3/4" />
        <ThemeSkeleton className="h-4 w-1/2" />
        <ThemeSkeleton className="h-20 w-full" />
      </div>
    </div>
  );
}

export function StatsSkeleton({ className, ...props }: { className?: string }) {
  return (
    <div className={cn('bg-card rounded-lg border border-border p-6', className)} {...props}>
      <div className="space-y-3">
        <ThemeSkeleton variant="circular" width={48} height={48} />
        <ThemeSkeleton className="h-8 w-20" />
        <ThemeSkeleton className="h-4 w-full" />
      </div>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4, className, ...props }: { 
  rows?: number; 
  cols?: number; 
  className?: string; 
}) {
  return (
    <div className={cn('bg-card rounded-lg border border-border', className)} {...props}>
      <div className="p-4 border-b border-border">
        <ThemeSkeleton className="h-6 w-40" />
      </div>
      <div className="p-4 space-y-3">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex space-x-4">
            {Array.from({ length: cols }).map((_, colIndex) => (
              <ThemeSkeleton 
                key={colIndex} 
                className="h-4 flex-1" 
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton({ className, ...props }: { className?: string }) {
  return (
    <div className={cn('bg-card rounded-lg border border-border p-6', className)} {...props}>
      <div className="space-y-4">
        <ThemeSkeleton className="h-6 w-32" />
        <ThemeSkeleton className="h-64 w-full" />
      </div>
    </div>
  );
}

export default ThemeSkeleton;
