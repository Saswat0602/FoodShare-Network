import React from 'react';
import { cn } from '@/lib/utils';

interface Category {
  value: string;
  label: string;
  icon: string;
  description: string;
}

interface CategorySelectorProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  error?: string;
  className?: string;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
  error,
  className,
}) => {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {categories.map((category) => (
          <div
            key={category.value}
            className={cn(
              'p-3 border rounded-lg cursor-pointer transition-colors',
              selectedCategory === category.value
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary/50',
              error && 'border-red-500'
            )}
            onClick={() => onSelectCategory(category.value)}
          >
            <div className="text-2xl mb-1">{category.icon}</div>
            <div className="text-sm font-medium">{category.label}</div>
            <div className="text-xs text-muted-foreground">{category.description}</div>
          </div>
        ))}
      </div>
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  );
};

export default CategorySelector;
