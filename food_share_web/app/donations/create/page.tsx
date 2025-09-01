'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { useDonationsWeb } from '../../../hooks/useDonationsWeb';
import { useAuthWeb } from '../../../hooks/useAuthWeb';
import { ProtectedRoute } from '../../../components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Package, CheckCircle, Clock, AlertTriangle, MapPin, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import FormField from '@/components/common/FormField';
import CategorySelector from '@/components/common/CategorySelector';
import UrgencySelector from '@/components/common/UrgencySelector';
import { AddressData } from '@/types/user';

interface FormData {
  title: string;
  description: string;
  quantity: string;
  unit: string;
  category: string;
  expiryDate?: Date;
  allergens: string[];
  dietaryInfo: string[];
  pickupInstructions: string;
  isFree: boolean;
  price: string;
  currency: string;
  availableFrom: Date;
  availableUntil: Date;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH';
  addressId?: string;
}

interface Category {
  value: string;
  label: string;
  icon: string;
  description: string;
}

interface Unit {
  value: string;
  label: string;
  description: string;
}

const categories: Category[] = [
  { value: 'GRAINS_CEREALS', label: 'Grains & Cereals', icon: '🌾', description: 'Rice, wheat, oats, etc.' },
  { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables', icon: '🥬', description: 'Fresh produce' },
  { value: 'DAIRY_PRODUCTS', label: 'Dairy Products', icon: '🥛', description: 'Milk, cheese, yogurt' },
  { value: 'MEAT_SEAFOOD', label: 'Meat & Seafood', icon: '🥩', description: 'Fresh meat and fish' },
  { value: 'BAKERY_ITEMS', label: 'Bakery Items', icon: '🥖', description: 'Bread, pastries, cakes' },
  { value: 'PREPARED_MEALS', label: 'Prepared Meals', icon: '🍽️', description: 'Ready-to-eat food' },
  { value: 'PACKAGED_FOODS', label: 'Packaged Foods', icon: '📦', description: 'Canned and packaged items' },
  { value: 'BEVERAGES', label: 'Beverages', icon: '🥤', description: 'Drinks and juices' },
  { value: 'FROZEN_FOODS', label: 'Frozen Foods', icon: '🧊', description: 'Frozen items' },
  { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices', icon: '🧂', description: 'Sauces and seasonings' },
  { value: 'OTHER', label: 'Other', icon: '📋', description: 'Miscellaneous items' },
];

const units: Unit[] = [
  { value: 'kg', label: 'Kilograms', description: 'Weight measurement' },
  { value: 'grams', label: 'Grams', description: 'Small weight measurement' },
  { value: 'liters', label: 'Liters', description: 'Volume measurement' },
  { value: 'pieces', label: 'Pieces', description: 'Individual items' },
  { value: 'packets', label: 'Packets', description: 'Small packages' },
  { value: 'boxes', label: 'Boxes', description: 'Box containers' },
  { value: 'bottles', label: 'Bottles', description: 'Bottle containers' },
  { value: 'cans', label: 'Cans', description: 'Can containers' },
  { value: 'dozens', label: 'Dozens', description: '12 items' },
];

const currencies = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

const urgencyLevels = [
  { value: 'LOW', label: 'Low', icon: Clock, color: 'text-green-600' },
  { value: 'MEDIUM', label: 'Medium', icon: AlertTriangle, color: 'text-yellow-600' },
  { value: 'HIGH', label: 'High', icon: AlertTriangle, color: 'text-red-600' },
];

export default function CreateDonationPage() {
  const router = useRouter();
  const { user } = useSelector((state: RootState) => state.auth);
  const { createDonation, loading } = useDonationsWeb();
  const { getUserAddresses } = useAuthWeb();

  const [formData, setFormData] = useState<FormData>({
    title: '',
    description: '',
    quantity: '',
    unit: 'kg',
    category: '',
    expiryDate: undefined,
    allergens: [],
    dietaryInfo: [],
    pickupInstructions: '',
    isFree: true,
    price: '',
    currency: 'USD',
    availableFrom: new Date(),
    availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    urgency: 'MEDIUM',
    addressId: undefined,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [userAddresses, setUserAddresses] = useState<AddressData[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);

  // Load user addresses on component mount
  useEffect(() => {
    const loadAddresses = async () => {
      try {
        setIsLoadingAddresses(true);
        const addresses = await getUserAddresses();
        setUserAddresses(addresses);
        
        // Set default address if available
        const defaultAddress = addresses.find(addr => addr.isDefault);
        if (defaultAddress) {
          setFormData(prev => ({ ...prev, addressId: defaultAddress.id }));
        }
      } catch (error) {
        console.error('Error loading addresses:', error);
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    if (user) {
      loadAddresses();
    }
  }, [user, getUserAddresses]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.quantity || isNaN(Number(formData.quantity)) || Number(formData.quantity) <= 0) {
      newErrors.quantity = 'Valid quantity is required';
    }

    if (!formData.unit) {
      newErrors.unit = 'Unit is required';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.isFree && (!formData.price || isNaN(Number(formData.price)) || Number(formData.price) <= 0)) {
      newErrors.price = 'Valid price is required for paid donations';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      const donationData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        quantity: Number(formData.quantity),
        unit: formData.unit,
        category: formData.category as any, // Type assertion for now
        expiryDate: formData.expiryDate?.toISOString(),
        allergens: formData.allergens,
        dietaryInfo: formData.dietaryInfo,
        pickupInstructions: formData.pickupInstructions.trim(),
        isFree: formData.isFree,
        price: formData.price ? Number(formData.price) : undefined,
        currency: formData.currency,
        availableFrom: formData.availableFrom.toISOString(),
        availableUntil: formData.availableUntil.toISOString(),
        urgency: formData.urgency,
        // Only send addressId if user has selected one, otherwise let backend create default
        ...(formData.addressId && { addressId: formData.addressId }),
      };

      await createDonation(donationData);
      router.push('/donations');
    } catch (error) {
      console.error('Error creating donation:', error);
    }
  };

  const updateFormData = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleAddressSelect = (addressId: string) => {
    updateFormData('addressId', addressId);
  };

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Create Donation</h1>
            <p className="text-muted-foreground">
              Share food with your community and help reduce waste
            </p>
          </div>

          {/* Address Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Pickup Location
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoadingAddresses ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  <p className="text-muted-foreground mt-2">Loading addresses...</p>
                </div>
              ) : userAddresses.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Select a pickup location for your donation:
                  </p>
                  {userAddresses.map((address) => (
                    <div
                      key={address.id}
                      className={cn(
                        'p-3 border rounded-lg cursor-pointer transition-colors',
                        formData.addressId === address.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      )}
                      onClick={() => handleAddressSelect(address.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{address.label || address.type}</span>
                            {address.isDefault && (
                              <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {address.street}, {address.city}, {address.state} {address.postalCode}
                          </p>
                          {address.landmark && (
                            <p className="text-xs text-muted-foreground">
                              Near: {address.landmark}
                            </p>
                          )}
                        </div>
                        {formData.addressId === address.id && (
                          <CheckCircle className="h-5 w-5 text-primary" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-muted-foreground mb-3">
                    No addresses found. The system will use your default location.
                  </p>
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Address
                  </Button>
                </div>
              )}
              
              {userAddresses.length > 0 && !formData.addressId && (
                <div className="text-amber-600 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <p className="text-sm">
                    ⚠️ Please select a pickup location for your donation.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Donation Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <FormField label="Title" required error={errors.title}>
                  <Input
                    placeholder="Enter donation title"
                    value={formData.title}
                    onChange={(e) => updateFormData('title', e.target.value)}
                    className={cn(errors.title && 'border-red-500')}
                  />
                </FormField>

                <FormField label="Description" required error={errors.description}>
                  <Textarea
                    placeholder="Describe the food item"
                    value={formData.description}
                    onChange={(e) => updateFormData('description', e.target.value)}
                    rows={3}
                    className={cn(errors.description && 'border-red-500')}
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Quantity" required error={errors.quantity}>
                    <Input
                      type="number"
                      placeholder="0"
                      value={formData.quantity}
                      onChange={(e) => updateFormData('quantity', e.target.value)}
                      className={cn(errors.quantity && 'border-red-500')}
                    />
                  </FormField>

                  <FormField label="Unit" required error={errors.unit}>
                    <Select value={formData.unit} onValueChange={(value) => updateFormData('unit', value)}>
                      <SelectTrigger className={cn(errors.unit && 'border-red-500')}>
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        {units.map((unit) => (
                          <SelectItem key={unit.value} value={unit.value}>
                            <div className="flex items-center gap-2">
                              <span>{unit.label}</span>
                              <span className="text-muted-foreground text-xs">({unit.description})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormField>
                </div>
              </div>

              {/* Category Selection */}
              <FormField label="Category" required error={errors.category}>
                <CategorySelector
                  categories={categories}
                  selectedCategory={formData.category}
                  onSelectCategory={(category) => updateFormData('category', category)}
                  error={errors.category}
                />
              </FormField>

              {/* Expiry Date */}
              <FormField label="Expiry Date (Optional)">
                <div className="relative">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          'w-full justify-start text-left font-normal',
                          !formData.expiryDate && 'text-muted-foreground'
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {formData.expiryDate ? format(formData.expiryDate, 'PPP') : 'Select date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={formData.expiryDate}
                        onSelect={(date: Date) => updateFormData('expiryDate', date)}
                        initialFocus
                        className="rounded-md border-0"
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </FormField>

              {/* Pickup Instructions */}
              <FormField label="Pickup Instructions">
                <Textarea
                  placeholder="Any special instructions for pickup?"
                  value={formData.pickupInstructions}
                  onChange={(e) => updateFormData('pickupInstructions', e.target.value)}
                  rows={2}
                />
              </FormField>

              {/* Urgency */}
              <FormField label="Urgency Level">
                <UrgencySelector
                  urgencyLevels={urgencyLevels}
                  selectedUrgency={formData.urgency}
                  onSelectUrgency={(urgency) => updateFormData('urgency', urgency)}
                />
              </FormField>

              {/* Pricing */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Pricing</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-muted-foreground">Free</span>
                    <Switch
                      checked={formData.isFree}
                      onCheckedChange={(checked) => updateFormData('isFree', checked)}
                    />
                    <span className="text-sm text-muted-foreground">Paid</span>
                  </div>
                </div>

                {!formData.isFree && (
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="Price" error={errors.price}>
                      <Input
                        type="number"
                        placeholder="0.00"
                        value={formData.price}
                        onChange={(e) => updateFormData('price', e.target.value)}
                        className={cn(errors.price && 'border-red-500')}
                      />
                    </FormField>

                    <FormField label="Currency">
                      <Select value={formData.currency} onValueChange={(value) => updateFormData('currency', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map((currency) => (
                            <SelectItem key={currency.code} value={currency.code}>
                              <div className="flex items-center gap-2">
                                <span>{currency.symbol}</span>
                                <span>{currency.code}</span>
                                <span className="text-muted-foreground text-xs">({currency.name})</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormField>
                  </div>
                )}
              </div>

              {/* Availability */}
              <div className="space-y-4">
                <span className="text-sm font-medium">Availability</span>
                <div className="grid grid-cols-2 gap-4">
                  <FormField label="Available From">
                    <div className="relative">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(formData.availableFrom, 'PPP')}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={formData.availableFrom}
                            onSelect={(date: Date) => date && updateFormData('availableFrom', date)}
                            initialFocus
                            className="rounded-md border-0"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </FormField>

                  <FormField label="Available Until">
                    <div className="relative">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left font-normal">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {format(formData.availableUntil, 'PPP')}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={formData.availableUntil}
                            onSelect={(date: Date) => date && updateFormData('availableUntil', date)}
                            initialFocus
                            className="rounded-md border-0"
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </FormField>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => router.back()}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={loading || (userAddresses.length > 0 && !formData.addressId)}
              className="flex-1"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Create Donation
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}