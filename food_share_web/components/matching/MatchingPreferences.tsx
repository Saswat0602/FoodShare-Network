'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Settings, Save, RefreshCw } from 'lucide-react';
import { MatchingPreferences as MatchingPreferencesType } from '@/types/matching';

interface MatchingPreferencesProps {
  preferences: MatchingPreferencesType;
  onPreferencesChange: (preferences: MatchingPreferencesType) => void;
  onSave: () => void;
  isLoading?: boolean;
}

const CATEGORIES = [
  'FRESH_PRODUCE', 'DAIRY', 'MEAT_POULTRY', 'BAKERY', 'PREPARED_FOODS',
  'PACKAGED_GOODS', 'BEVERAGES', 'FROZEN_FOODS', 'CANNED_GOODS', 'OTHER'
];

const DIETARY_RESTRICTIONS = [
  'VEGETARIAN', 'VEGAN', 'GLUTEN_FREE', 'DAIRY_FREE', 'NUT_FREE',
  'SOY_FREE', 'KOSHER', 'HALAL', 'LOW_SODIUM', 'LOW_SUGAR'
];

const PICKUP_TIMES = [
  'MORNING', 'AFTERNOON', 'EVENING', 'WEEKEND', 'WEEKDAY'
];

const URGENCY_PREFERENCES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export const MatchingPreferences: React.FC<MatchingPreferencesProps> = ({
  preferences,
  onPreferencesChange,
  onSave,
  isLoading = false,
}) => {
  const [activeTab, setActiveTab] = useState('categories');

  const updatePreference = <K extends keyof MatchingPreferencesType>(
    key: K,
    value: MatchingPreferencesType[K]
  ) => {
    onPreferencesChange({ ...preferences, [key]: value });
  };

  const toggleArrayPreference = <K extends keyof MatchingPreferencesType>(
    key: K,
    value: string
  ) => {
    const currentArray = (preferences[key] as string[]) || [];
    const newArray = currentArray.includes(value)
      ? currentArray.filter(item => item !== value)
      : [...currentArray, value];
    updatePreference(key, newArray as MatchingPreferencesType[K]);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5" />
          Matching Preferences
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="dietary">Dietary</TabsTrigger>
            <TabsTrigger value="location">Location</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>

          {/* Categories Tab */}
          <TabsContent value="categories" className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Preferred Categories</Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => (
                    <Badge
                      key={category}
                      variant={preferences.preferredCategories?.includes(category) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/10"
                      onClick={() => toggleArrayPreference('preferredCategories', category)}
                    >
                      {category.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Acceptable Categories</Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => (
                    <Badge
                      key={category}
                      variant={preferences.acceptableCategories?.includes(category) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/10"
                      onClick={() => toggleArrayPreference('acceptableCategories', category)}
                    >
                      {category.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Excluded Categories</Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((category) => (
                    <Badge
                      key={category}
                      variant={preferences.excludedCategories?.includes(category) ? "destructive" : "outline"}
                      className="cursor-pointer hover:bg-destructive/10"
                      onClick={() => toggleArrayPreference('excludedCategories', category)}
                    >
                      {category.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Dietary Tab */}
          <TabsContent value="dietary" className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Dietary Restrictions</Label>
                <div className="flex flex-wrap gap-2">
                  {DIETARY_RESTRICTIONS.map((restriction) => (
                    <Badge
                      key={restriction}
                      variant={preferences.dietaryRestrictions?.includes(restriction) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/10"
                      onClick={() => toggleArrayPreference('dietaryRestrictions', restriction)}
                    >
                      {restriction.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Allergens to Avoid</Label>
                <div className="flex flex-wrap gap-2">
                  {DIETARY_RESTRICTIONS.map((allergen) => (
                    <Badge
                      key={allergen}
                      variant={preferences.allergens?.includes(allergen) ? "destructive" : "outline"}
                      className="cursor-pointer hover:bg-destructive/10"
                      onClick={() => toggleArrayPreference('allergens', allergen)}
                    >
                      {allergen.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Additional Dietary Info</Label>
                <Textarea
                  placeholder="Any additional dietary requirements or preferences..."
                  value={preferences.dietaryInfo?.join(', ') || ''}
                  onChange={(e) => updatePreference('dietaryInfo', e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          {/* Location Tab */}
          <TabsContent value="location" className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-3">
                <Label className="text-sm font-medium">Maximum Distance (km)</Label>
                <Input
                  type="number"
                  placeholder="10"
                  value={preferences.maxDistance || ''}
                  onChange={(e) => updatePreference('maxDistance', e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Preferred Pickup Times</Label>
                <div className="flex flex-wrap gap-2">
                  {PICKUP_TIMES.map((time) => (
                    <Badge
                      key={time}
                      variant={preferences.preferredPickupTimes?.includes(time) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/10"
                      onClick={() => toggleArrayPreference('preferredPickupTimes', time)}
                    >
                      {time.replace(/_/g, ' ')}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Maximum Pickup Delay (hours)</Label>
                <Input
                  type="number"
                  placeholder="24"
                  value={preferences.maxPickupDelay || ''}
                  onChange={(e) => updatePreference('maxPickupDelay', e.target.value ? Number(e.target.value) : undefined)}
                />
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Preferred Locations</Label>
                <Textarea
                  placeholder="Enter preferred pickup locations (one per line)..."
                  value={preferences.preferredLocations?.join('\n') || ''}
                  onChange={(e) => updatePreference('preferredLocations', e.target.value.split('\n').filter(Boolean))}
                  rows={3}
                />
              </div>
            </div>
          </TabsContent>

          {/* Advanced Tab */}
          <TabsContent value="advanced" className="space-y-6">
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Min Quantity</Label>
                  <Input
                    type="number"
                    placeholder="1"
                    value={preferences.minQuantity || ''}
                    onChange={(e) => updatePreference('minQuantity', e.target.value ? Number(e.target.value) : undefined)}
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Max Quantity</Label>
                  <Input
                    type="number"
                    placeholder="100"
                    value={preferences.maxQuantity || ''}
                    onChange={(e) => updatePreference('maxQuantity', e.target.value ? Number(e.target.value) : undefined)}
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Urgency Preferences</Label>
                <div className="flex flex-wrap gap-2">
                  {URGENCY_PREFERENCES.map((urgency) => (
                    <Badge
                      key={urgency}
                      variant={preferences.urgencyPreferences?.includes(urgency) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/10"
                      onClick={() => toggleArrayPreference('urgencyPreferences', urgency)}
                    >
                      {urgency}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Requirements</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requireRefrigeration"
                      checked={preferences.requireRefrigeration || false}
                      onCheckedChange={(checked) => updatePreference('requireRefrigeration', checked as boolean)}
                    />
                    <Label htmlFor="requireRefrigeration" className="text-sm">
                      Require Refrigeration
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="requireTransport"
                      checked={preferences.requireTransport || false}
                      onCheckedChange={(checked) => updatePreference('requireTransport', checked as boolean)}
                    />
                    <Label htmlFor="requireTransport" className="text-sm">
                      Require Transport
                    </Label>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-medium">Minimum Donor Rating</Label>
                <Select
                  value={preferences.minDonorRating?.toString() || '0'}
                  onValueChange={(value) => updatePreference('minDonorRating', Number(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select minimum rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">No minimum</SelectItem>
                    <SelectItem value="1">1+ stars</SelectItem>
                    <SelectItem value="2">2+ stars</SelectItem>
                    <SelectItem value="3">3+ stars</SelectItem>
                    <SelectItem value="4">4+ stars</SelectItem>
                    <SelectItem value="5">5 stars only</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Save Button */}
        <div className="flex justify-end pt-6 border-t">
          <Button
            onClick={onSave}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            {isLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Preferences
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

