import React from 'react';
import { cn } from '@/lib/utils';
import { Clock, AlertTriangle } from 'lucide-react';

interface UrgencyLevel {
  value: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

interface UrgencySelectorProps {
  urgencyLevels: UrgencyLevel[];
  selectedUrgency: string;
  onSelectUrgency: (urgency: string) => void;
  className?: string;
}

export const UrgencySelector: React.FC<UrgencySelectorProps> = ({
  urgencyLevels,
  selectedUrgency,
  onSelectUrgency,
  className,
}) => {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex gap-3">
        {urgencyLevels.map((level) => {
          const Icon = level.icon;
          return (
            <div
              key={level.value}
              className={cn(
                'flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors',
                selectedUrgency === level.value
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              )}
              onClick={() => onSelectUrgency(level.value)}
            >
              <Icon className={cn('h-4 w-4', level.color)} />
              <span className="text-sm font-medium">{level.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UrgencySelector;
