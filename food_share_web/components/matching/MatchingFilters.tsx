'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Filter, X } from 'lucide-react';
import { MatchingFilters as MatchingFiltersType } from '@/types/matching';

interface MatchingFiltersProps {
  filters: MatchingFiltersType;
  onFiltersChange: (filters: MatchingFiltersType) => void;
  onReset: () => void;
  isLoading?: boolean;
}

const CATEGORIES = [
  'FRESH_PRODUCE', 'DAIRY', 'MEAT_POULTRY', 'BAKERY', 'PREPARED_FOODS',
  'PACKAGED_GOODS', 'BEVERAGES', 'FROZEN_FOODS', 'CANNED_GOODS', 'OTHER'
];

const URGENCY_LEVELS = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'distance', label: 'Distance' },
  { value: 'time', label: 'Time Posted' },
  { value: 'quantity', label: 'Quantity' },
  { value: 'rating', label: 'Donor Rating' },
  { value: 'urgency', label: 'Urgency' },
];

export const MatchingFilters: React.FC<MatchingFiltersProps> = ({
  filters,
  onFiltersChange,
  onReset,
  isLoading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const updateFilter = <K extends keyof MatchingFiltersType>(
    key: K,
    value: MatchingFiltersType[K]
  ) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const toggleArrayFilter = <K extends keyof MatchingFiltersType>(
    key: K,
    value: string
  ) => {
    const currentArray = (filters[key] as string[]) || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    updateFilter(key, newArray as MatchingFiltersType[K]);
  };

  const clearFilter = (key: keyof MatchingFiltersType) => {
    updateFilter(key, undefined as MatchingFiltersType[keyof MatchingFiltersType]);
  };

  const hasActiveFilters = Object.values(filters).some(value => 
    value !== undefined && value !== null && 
    (Array.isArray(value) ? value.length > 0 : true)
  );

  return (
    <Card className="w-full">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filters
                {hasActiveFilters && (
                  <Badge variant="secondary" className="ml-2">
                    Active
                  </Badge>
                )}
              </CardTitle>
              <ChevronDown className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className="space-y-6">
            {/* Categories */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Categories</Label>
                {filters.category && filters.category.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => clearFilter('category')}
                    className="h-6 px-2 text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((category) => (
                  <Badge
                    key={category}
                    variant={filters.category?.includes(category) ? "default" : "outline"}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => toggleArrayFilter('category', category)}
                  >
                    {category.replace(/_/g, ' ')}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Urgency Levels */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Urgency</Label>
                {filters.urgency && filters.urgency.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => clearFilter('urgency')}
                    className="h-6 px-2 text-xs"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear
                  </Button>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {URGENCY_LEVELS.map((urgency) => (
                  <Badge
                    key={urgency}
                    variant={filters.urgency?.includes(urgency) ? "default" : "outline"}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => toggleArrayFilter('urgency', urgency)}
                  >
                    {urgency}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Quantity Range */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Quantity Range</Label>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs text-gray-500">Min Quantity</Label>
                  <Input
                    type="number"
                    placeholder="Min"
                    value={filters.minQuantity || ''}
                    onChange={(e) => updateFilter('minQuantity', e.target.value ? Number(e.target.value) : undefined)}
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-gray-500">Max Quantity</Label>
                  <Input
                    type="number"
                    placeholder="Max"
                    value={filters.maxQuantity || ''}
                    onChange={(e) => updateFilter('maxQuantity', e.target.value ? Number(e.target.value) : undefined)}
                  />
                </div>
              </div>
            </div>

            {/* Distance */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Distance: {filters.radius || 10} km</Label>
              <Slider
                value={[filters.radius || 10]}
                onValueChange={([value]) => updateFilter('radius', value)}
                max={100}
                min={1}
                step={1}
                className="w-full"
              />
            </div>

            {/* Requirements */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Requirements</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="refrigeration"
                    checked={filters.requiresRefrigeration || false}
                    onCheckedChange={(checked) => updateFilter('requiresRefrigeration', checked as boolean)}
                  />
                  <Label htmlFor="refrigeration" className="text-sm">
                    Requires Refrigeration
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="transport"
                    checked={filters.requiresTransport || false}
                    onCheckedChange={(checked) => updateFilter('requiresTransport', checked as boolean)}
                  />
                  <Label htmlFor="transport" className="text-sm">
                    Requires Transport
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="verified"
                    checked={filters.verifiedDonorsOnly || false}
                    onCheckedChange={(checked) => updateFilter('verifiedDonorsOnly', checked as boolean)}
                  />
                  <Label htmlFor="verified" className="text-sm">
                    Verified Donors Only
                  </Label>
                </div>
              </div>
            </div>

            {/* Sort Options */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Sort By</Label>
              <div className="grid grid-cols-2 gap-4">
                <Select
                  value={filters.sortBy || 'relevance'}
                  onValueChange={(value) => updateFilter('sortBy', value as 'relevance' | 'distance' | 'time' | 'quantity' | 'rating' | 'urgency')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={filters.sortOrder || 'desc'}
                  onValueChange={(value) => updateFilter('sortOrder', value as 'asc' | 'desc')}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="asc">Ascending</SelectItem>
                    <SelectItem value="desc">Descending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-4 border-t">
              <Button
                variant="outline"
                onClick={onReset}
                disabled={isLoading}
                className="flex-1"
              >
                Reset Filters
              </Button>
              <Button
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
                className="flex-1"
              >
                Apply Filters
              </Button>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};
