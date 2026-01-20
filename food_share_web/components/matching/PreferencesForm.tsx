'use client';

import React, { useState, useEffect } from 'react';
import { useMatchingWeb } from '../../hooks/useMatchingWeb';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Slider } from '../ui/slider';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Alert, AlertDescription } from '../ui/alert';
import { Loader2, Save, RotateCcw, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

const FOOD_CATEGORIES = [
  { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables', icon: '🍎', color: '#4CAF50' },
  { value: 'BAKERY_ITEMS', label: 'Bakery Items', icon: '🥖', color: '#FF9800' },
  { value: 'DAIRY_PRODUCTS', label: 'Dairy Products', icon: '🥛', color: '#2196F3' },
  { value: 'MEAT_SEAFOOD', label: 'Meat & Seafood', icon: '🥩', color: '#F44336' },
  { value: 'PREPARED_MEALS', label: 'Prepared Meals', icon: '🍽️', color: '#9C27B0' },
  { value: 'PACKAGED_FOODS', label: 'Packaged Foods', icon: '📦', color: '#607D8B' },
  { value: 'BEVERAGES', label: 'Beverages', icon: '🥤', color: '#00BCD4' },
  { value: 'FROZEN_FOODS', label: 'Frozen Foods', icon: '❄️', color: '#03A9F4' },
  { value: 'GRAINS_CEREALS', label: 'Grains & Cereals', icon: '🌾', color: '#8BC34A' },
  { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices', icon: '🧂', color: '#FF5722' },
  { value: 'OTHER', label: 'Other', icon: '🔸', color: '#795548' }
];

const DIETARY_OPTIONS = [
  { value: 'vegetarian', label: 'Vegetarian', icon: '🌱' },
  { value: 'vegan', label: 'Vegan', icon: '🌿' },
  { value: 'gluten-free', label: 'Gluten-Free', icon: '🌾' },
  { value: 'dairy-free', label: 'Dairy-Free', icon: '🥛' },
  { value: 'nut-free', label: 'Nut-Free', icon: '🥜' },
  { value: 'organic', label: 'Organic', icon: '🌿' },
  { value: 'local', label: 'Local', icon: '📍' },
  { value: 'halal', label: 'Halal', icon: '☪️' },
  { value: 'kosher', label: 'Kosher', icon: '✡️' }
];

const URGENCY_LEVELS = [
  { value: 'LOW', label: 'Low', color: '#4CAF50' },
  { value: 'MEDIUM', label: 'Medium', color: '#FF9800' },
  { value: 'HIGH', label: 'High', color: '#F44336' },
  { value: 'URGENT', label: 'Urgent', color: '#9C27B0' }
];

const FRESHNESS_LEVELS = [
  { value: 'EXCELLENT', label: 'Excellent', color: '#4CAF50' },
  { value: 'GOOD', label: 'Good', color: '#8BC34A' },
  { value: 'ACCEPTABLE', label: 'Acceptable', color: '#FFC107' }
];

interface PreferencesFormProps {
  onSave?: () => void;
  onCancel?: () => void;
}

const PreferencesForm: React.FC<PreferencesFormProps> = ({ onSave, onCancel }) => {
  const {
    preferences: hookPreferences,
    updatePreferences,
    loading
  } = useMatchingWeb();

  const [preferences, setPreferences] = useState({
    preferredCategories: [] as string[],
    acceptableCategories: [] as string[],
    dietaryRestrictions: [] as string[],
    maxDistance: 10.0,
    urgencyPreferences: ['HIGH', 'MEDIUM', 'LOW'],
    freshnessPreferences: ['EXCELLENT', 'GOOD', 'ACCEPTABLE'],
    quantityPreferences: {
      min: 1,
      max: 100,
      unit: 'items'
    },
    timePreferences: {
      preferredHours: ['09:00', '12:00', '15:00', '18:00'],
      maxPickupDelay: 24
    },
    notificationSettings: {
      email: true,
      push: true,
      sms: false,
      frequency: 'immediate'
    },
    algorithmSettings: {
      prioritizeDistance: true,
      prioritizeUrgency: true,
      prioritizeFreshness: true,
      considerDonorRating: true,
      considerUserRating: false
    },
    ...hookPreferences
  });

  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hookPreferences && Object.keys(hookPreferences).length > 0) {
      setPreferences(prev => ({ ...prev, ...hookPreferences }));
    }
  }, [hookPreferences]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      await updatePreferences(preferences);
      setHasChanges(false);
      toast.success('Your preferences have been saved!');
      onSave?.();
    } catch {
      setError('Failed to save preferences. Please try again.');
      toast.error('Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    try {
      setSaving(true);
      setError(null);
      const defaultPrefs = {
        preferredCategories: [] as string[],
        acceptableCategories: [] as string[],
        dietaryRestrictions: [] as string[],
        maxDistance: 10.0,
        urgencyPreferences: ['HIGH', 'MEDIUM', 'LOW'],
        freshnessPreferences: ['EXCELLENT', 'GOOD', 'ACCEPTABLE'],
        quantityPreferences: {
          min: 1,
          max: 100,
          unit: 'items'
        },
        timePreferences: {
          preferredHours: ['09:00', '12:00', '15:00', '18:00'],
          maxPickupDelay: 24
        },
        notificationSettings: {
          email: true,
          push: true,
          sms: false,
          frequency: 'immediate'
        },
        algorithmSettings: {
          prioritizeDistance: true,
          prioritizeUrgency: true,
          prioritizeFreshness: true,
          considerDonorRating: true,
          considerUserRating: false
        }
      };
      await updatePreferences(defaultPrefs);
      setPreferences(defaultPrefs);
      setHasChanges(false);
      toast.success('Preferences have been reset to default.');
    } catch {
      setError('Failed to reset preferences. Please try again.');
      toast.error('Failed to reset preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleArrayItem = (array: string[], item: string, setter: (items: string[]) => void) => {
    const newArray = array.includes(item)
      ? array.filter(i => i !== item)
      : [...array, item];
    setter(newArray);
    setHasChanges(true);
  };

  const updateDistance = (distance: number) => {
    setPreferences(prev => ({ ...prev, maxDistance: distance }));
    setHasChanges(true);
  };

  const updateQuantity = (field: 'min' | 'max', value: number) => {
    setPreferences(prev => ({
      ...prev,
      quantityPreferences: {
        ...prev.quantityPreferences,
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const updateTimePreference = (field: 'maxPickupDelay', value: number) => {
    setPreferences(prev => ({
      ...prev,
      timePreferences: {
        ...prev.timePreferences,
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const updateNotification = (field: string, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      notificationSettings: {
        ...prev.notificationSettings,
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const updateAlgorithm = (field: string, value: boolean) => {
    setPreferences(prev => ({
      ...prev,
      algorithmSettings: {
        ...prev.algorithmSettings,
        [field]: value
      }
    }));
    setHasChanges(true);
  };

  const renderCategoryChip = (category: typeof FOOD_CATEGORIES[0], isSelected: boolean, isPreferred: boolean = true) => (
    <Badge
      key={category.value}
      variant={isSelected ? "default" : "outline"}
      className={`cursor-pointer transition-all hover:scale-105 ${isSelected ? 'text-white' : 'hover:bg-gray-100'
        }`}
      style={{
        backgroundColor: isSelected ? category.color : undefined,
        borderColor: isSelected ? category.color : undefined
      }}
      onClick={() => toggleArrayItem(
        isPreferred ? preferences.preferredCategories : preferences.acceptableCategories,
        category.value,
        (items) => setPreferences(prev => ({
          ...prev,
          [isPreferred ? 'preferredCategories' : 'acceptableCategories']: items
        }))
      )}
    >
      <span className="mr-2">{category.icon}</span>
      {category.label}
    </Badge>
  );

  const renderDietaryChip = (dietary: typeof DIETARY_OPTIONS[0], isSelected: boolean) => (
    <Badge
      key={dietary.value}
      variant={isSelected ? "default" : "outline"}
      className={`cursor-pointer transition-all hover:scale-105 ${isSelected ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'
        }`}
      onClick={() => toggleArrayItem(
        preferences.dietaryRestrictions,
        dietary.value,
        (items) => setPreferences(prev => ({ ...prev, dietaryRestrictions: items }))
      )}
    >
      <span className="mr-2">{dietary.icon}</span>
      {dietary.label}
    </Badge>
  );

  const renderUrgencyChip = (urgency: typeof URGENCY_LEVELS[0], isSelected: boolean) => (
    <Badge
      key={urgency.value}
      variant={isSelected ? "default" : "outline"}
      className={`cursor-pointer transition-all hover:scale-105 ${isSelected ? 'text-white' : 'hover:bg-gray-100'
        }`}
      style={{
        backgroundColor: isSelected ? urgency.color : undefined,
        borderColor: isSelected ? urgency.color : undefined
      }}
      onClick={() => toggleArrayItem(
        preferences.urgencyPreferences,
        urgency.value,
        (items) => setPreferences(prev => ({ ...prev, urgencyPreferences: items }))
      )}
    >
      {urgency.label}
    </Badge>
  );

  const renderFreshnessChip = (freshness: typeof FRESHNESS_LEVELS[0], isSelected: boolean) => (
    <Badge
      key={freshness.value}
      variant={isSelected ? "default" : "outline"}
      className={`cursor-pointer transition-all hover:scale-105 ${isSelected ? 'text-white' : 'hover:bg-gray-100'
        }`}
      style={{
        backgroundColor: isSelected ? freshness.color : undefined,
        borderColor: isSelected ? freshness.color : undefined
      }}
      onClick={() => toggleArrayItem(
        preferences.freshnessPreferences,
        freshness.value,
        (items) => setPreferences(prev => ({ ...prev, freshnessPreferences: items }))
      )}
    >
      {freshness.label}
    </Badge>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading preferences...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Preferred Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Preferred Food Categories</CardTitle>
          <CardDescription>
            Select your most preferred food categories for better matching
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {FOOD_CATEGORIES.map(category =>
              renderCategoryChip(category, preferences.preferredCategories.includes(category.value), true)
            )}
          </div>
        </CardContent>
      </Card>

      {/* Acceptable Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Acceptable Food Categories</CardTitle>
          <CardDescription>
            Select categories you&apos;re willing to accept
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {FOOD_CATEGORIES.map(category =>
              renderCategoryChip(category, preferences.acceptableCategories.includes(category.value), false)
            )}
          </div>
        </CardContent>
      </Card>

      {/* Dietary Restrictions */}
      <Card>
        <CardHeader>
          <CardTitle>Dietary Restrictions</CardTitle>
          <CardDescription>
            Select any dietary restrictions or preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map(dietary =>
              renderDietaryChip(dietary, preferences.dietaryRestrictions.includes(dietary.value))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Urgency & Freshness */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Preferred Urgency Levels</CardTitle>
            <CardDescription>
              Select urgency levels you&apos;re interested in
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {URGENCY_LEVELS.map(urgency =>
                renderUrgencyChip(urgency, preferences.urgencyPreferences.includes(urgency.value))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preferred Freshness Levels</CardTitle>
            <CardDescription>
              Select freshness levels you&apos;re comfortable with
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {FRESHNESS_LEVELS.map(freshness =>
                renderFreshnessChip(freshness, preferences.freshnessPreferences.includes(freshness.value))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Distance & Quantity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Maximum Distance</CardTitle>
            <CardDescription>
              Maximum distance you&apos;re willing to travel (km)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  {preferences.maxDistance} kilometers
                </span>
              </div>
              <Slider
                value={[preferences.maxDistance]}
                onValueChange={([value]) => updateDistance(value)}
                max={100}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>1 km</span>
                <span>100 km</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quantity Preferences</CardTitle>
            <CardDescription>
              Preferred quantity range for donations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="min-quantity">Minimum</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="min-quantity"
                      type="number"
                      value={preferences.quantityPreferences.min}
                      onChange={(e) => updateQuantity('min', parseInt(e.target.value) || 1)}
                      min="1"
                      className="w-full"
                    />
                    <span className="text-sm text-gray-500">items</span>
                  </div>
                </div>
                <div>
                  <Label htmlFor="max-quantity">Maximum</Label>
                  <div className="flex items-center space-x-2">
                    <Input
                      id="max-quantity"
                      type="number"
                      value={preferences.quantityPreferences.max}
                      onChange={(e) => updateQuantity('max', parseInt(e.target.value) || 100)}
                      min={preferences.quantityPreferences.min}
                      className="w-full"
                    />
                    <span className="text-sm text-gray-500">items</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time Preferences */}
      <Card>
        <CardHeader>
          <CardTitle>Time Preferences</CardTitle>
          <CardDescription>
            Maximum pickup delay you&apos;re comfortable with
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Maximum Pickup Delay: {preferences.timePreferences.maxPickupDelay} hours
              </span>
            </div>
            <div className="flex gap-2">
              {[6, 12, 24, 48, 72].map(hours => (
                <Button
                  key={hours}
                  variant={preferences.timePreferences.maxPickupDelay === hours ? "default" : "outline"}
                  size="sm"
                  onClick={() => updateTimePreference('maxPickupDelay', hours)}
                >
                  {hours}h
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>
            Choose how you want to be notified about matches
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email-notifications">Email Notifications</Label>
                <p className="text-sm text-gray-500">Receive email alerts for new matches</p>
              </div>
              <Switch
                id="email-notifications"
                checked={preferences.notificationSettings.email}
                onCheckedChange={(checked) => updateNotification('email', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="push-notifications">Push Notifications</Label>
                <p className="text-sm text-gray-500">Receive push notifications on your device</p>
              </div>
              <Switch
                id="push-notifications"
                checked={preferences.notificationSettings.push}
                onCheckedChange={(checked) => updateNotification('push', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="sms-notifications">SMS Notifications</Label>
                <p className="text-sm text-gray-500">Receive text message alerts</p>
              </div>
              <Switch
                id="sms-notifications"
                checked={preferences.notificationSettings.sms}
                onCheckedChange={(checked) => updateNotification('sms', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Algorithm Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Algorithm Settings</CardTitle>
          <CardDescription>
            Customize how the matching algorithm prioritizes results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="prioritize-distance">Prioritize Distance</Label>
                <p className="text-sm text-gray-500">Show closer matches first</p>
              </div>
              <Switch
                id="prioritize-distance"
                checked={preferences.algorithmSettings.prioritizeDistance}
                onCheckedChange={(checked) => updateAlgorithm('prioritizeDistance', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="prioritize-urgency">Prioritize Urgency</Label>
                <p className="text-sm text-gray-500">Show urgent matches first</p>
              </div>
              <Switch
                id="prioritize-urgency"
                checked={preferences.algorithmSettings.prioritizeUrgency}
                onCheckedChange={(checked) => updateAlgorithm('prioritizeUrgency', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="prioritize-freshness">Prioritize Freshness</Label>
                <p className="text-sm text-gray-500">Show fresher items first</p>
              </div>
              <Switch
                id="prioritize-freshness"
                checked={preferences.algorithmSettings.prioritizeFreshness}
                onCheckedChange={(checked) => updateAlgorithm('prioritizeFreshness', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="consider-donor-rating">Consider Donor Rating</Label>
                <p className="text-sm text-gray-500">Factor in donor ratings when matching</p>
              </div>
              <Switch
                id="consider-donor-rating"
                checked={preferences.algorithmSettings.considerDonorRating}
                onCheckedChange={(checked) => updateAlgorithm('considerDonorRating', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="consider-user-rating">Consider User Rating</Label>
                <p className="text-sm text-gray-500">Factor in your rating when matching</p>
              </div>
              <Switch
                id="consider-user-rating"
                checked={preferences.algorithmSettings.considerUserRating}
                onCheckedChange={(checked) => updateAlgorithm('considerUserRating', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-between items-center pt-6 border-t">
        <Button
          variant="outline"
          onClick={handleReset}
          disabled={saving}
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Reset to Default
        </Button>

        <div className="flex gap-3">
          {onCancel && (
            <Button variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className={hasChanges ? 'bg-blue-600 hover:bg-blue-700' : 'opacity-50'}
          >
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            {saving ? 'Saving...' : 'Save Preferences'}
          </Button>
        </div>
      </div>

      {hasChanges && (
        <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
          <AlertCircle className="h-4 w-4" />
          You have unsaved changes. Don&apos;t forget to save your preferences!
        </div>
      )}
    </div>
  );
};

export default PreferencesForm;
