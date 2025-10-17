'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../../../redux/store';
import { useDonationsWeb } from '../../../../hooks/useDonationsWeb';
import { useAuthWeb } from '../../../../hooks/useAuthWeb';
import { ProtectedRoute } from '../../../../components/auth/ProtectedRoute';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Package, CheckCircle, Clock, AlertTriangle, MapPin, Save, ArrowLeft, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import FormField from '@/components/common/FormField';
import CategorySelector from '@/components/common/CategorySelector';
import UrgencySelector from '@/components/common/UrgencySelector';
import { AddressData } from '@/types/user';
import { Donation, BackendFoodCategory } from '@/types/donations';
import donationsService from '../../../../services/donationsService';
import { useToast } from '@/hooks/useToast';


interface FormData {
  title: string;
  description: string;
  quantity: string;
  unit: string;
  category: BackendFoodCategory;
  expiryDate?: Date;
  allergens: string[];
  dietaryInfo: string[];
  pickupInstructions: string;
  isFree: boolean;
  price: string;
  currency: string;
  availableFrom: Date;
  availableUntil: Date;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  addressId?: string;
}

const categories = [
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

const units = [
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
  { value: 'URGENT', label: 'Urgent', icon: AlertTriangle, color: 'text-red-800' },
];

export default function EditDonationPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const donationId = params.id as string;
  const { user } = useSelector((state: RootState) => state.auth);
  const { updateDonation, loading } = useDonationsWeb();
  const { getUserAddresses } = useAuthWeb();
  const { success, error: showError } = useToast();

  // Try to get donation data from URL params first (more efficient)
  const donationDataFromParams = searchParams.get('donationData');
  let initialDonation: Donation | null = null;
  
  if (donationDataFromParams) {
    try {
      const parsed = JSON.parse(decodeURIComponent(donationDataFromParams));
      
      // Validate that we have the essential fields
      if (parsed && parsed.id && parsed.title && parsed.donorId && parsed.category && parsed.quantity) {
        initialDonation = parsed;
      }
    } catch {
      // Silently handle parsing errors
    }
  }

  const [formData, setFormData] = useState<FormData>(() => {
    // If we have initial donation data, pre-populate the form immediately
    if (initialDonation) {
      return {
        title: initialDonation.title || '',
        description: initialDonation.description || '',
        quantity: initialDonation.quantity?.toString() || '',
        unit: initialDonation.unit || 'kg',
        category: initialDonation.category || 'OTHER',
        expiryDate: initialDonation.expiryDate ? new Date(initialDonation.expiryDate) : undefined,
        allergens: initialDonation.allergens || [],
        dietaryInfo: initialDonation.dietaryInfo || [],
        pickupInstructions: initialDonation.pickupInstructions || '',
        isFree: initialDonation.isFree ?? true,
        price: initialDonation.price?.toString() || '',
        currency: initialDonation.currency || 'INR',
        availableFrom: initialDonation.availableFrom ? new Date(initialDonation.availableFrom) : new Date(),
        availableUntil: initialDonation.availableUntil ? new Date(initialDonation.availableUntil) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        urgency: initialDonation.urgency || 'MEDIUM',
        addressId: initialDonation.addressId,
      };
    }
    
    // Default empty form
    return {
      title: '',
      description: '',
      quantity: '',
      unit: 'kg',
      category: 'OTHER',
      expiryDate: undefined,
      allergens: [],
      dietaryInfo: [],
      pickupInstructions: '',
      isFree: true,
      price: '',
      currency: 'INR',
      availableFrom: new Date(),
      availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      urgency: 'MEDIUM',
      addressId: undefined,
    };
  });

  const [userAddresses, setUserAddresses] = useState<AddressData[]>([]);
  const [isLoadingAddresses, setIsLoadingAddresses] = useState(false);
  const [isLoadingDonation, setIsLoadingDonation] = useState(!initialDonation); // No loading if we have data
  const [donation, setDonation] = useState<Donation | null>(initialDonation);

  // Load donation data
  useEffect(() => {
    const loadDonation = async () => {
      try {
        setIsLoadingDonation(true);
        
        // Check if user is authenticated
        if (!user?.id) {
          throw new Error('You must be logged in to edit donations');
        }

        // If we have initial donation data from URL params, use it (no API call needed!)
        if (initialDonation) {
          // Check if user owns this donation
          if (initialDonation.donorId !== user?.id && initialDonation.donor?.id !== user?.id) {
            throw new Error('You do not have permission to edit this donation');
          }
          
          setDonation(initialDonation);
          
          // Pre-populate form with existing data
          const newFormData = {
            title: initialDonation.title || '',
            description: initialDonation.description || '',
            quantity: initialDonation.quantity?.toString() || '',
            unit: initialDonation.unit || 'kg',
            category: initialDonation.category || 'OTHER',
            expiryDate: initialDonation.expiryDate ? new Date(initialDonation.expiryDate) : undefined,
            allergens: initialDonation.allergens || [],
            dietaryInfo: initialDonation.dietaryInfo || [],
            pickupInstructions: initialDonation.pickupInstructions || '',
            isFree: initialDonation.isFree ?? true,
            price: initialDonation.price?.toString() || '',
            currency: initialDonation.currency || 'INR',
            availableFrom: initialDonation.availableFrom ? new Date(initialDonation.availableFrom) : new Date(),
            availableUntil: initialDonation.availableUntil ? new Date(initialDonation.availableUntil) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            urgency: initialDonation.urgency || 'MEDIUM',
            addressId: initialDonation.addressId,
          };
          
          setFormData(newFormData);
          
          setIsLoadingDonation(false);
          success('Donation loaded successfully!');
          return; // Exit early - no API call needed!
        }
        
        // Fallback: API call only if no data from URL params
        const response = await donationsService.getDonationById(donationId);
        
        // Check if response has donation data
        if (!response || !response.donation) {
          throw new Error('Donation not found');
        }
        
        const donationData = response.donation;
        
        // Check if user owns this donation
        if (donationData.donorId !== user?.id && donationData.donor?.id !== user?.id) {
          throw new Error('You do not have permission to edit this donation');
        }
        
        setDonation(donationData);

        // Pre-populate form with existing data
        setFormData({
          title: donationData.title || '',
          description: donationData.description || '',
          quantity: donationData.quantity?.toString() || '',
          unit: donationData.unit || 'kg',
          category: donationData.category || 'OTHER',
          expiryDate: donationData.expiryDate ? new Date(donationData.expiryDate) : undefined,
          allergens: donationData.allergens || [],
          dietaryInfo: donationData.dietaryInfo || [],
          pickupInstructions: donationData.pickupInstructions || '',
          isFree: donationData.isFree ?? true,
          price: donationData.price?.toString() || '',
          currency: donationData.currency || 'INR',
          availableFrom: donationData.availableFrom ? new Date(donationData.availableFrom) : new Date(),
          availableUntil: donationData.availableUntil ? new Date(donationData.availableUntil) : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          urgency: donationData.urgency || 'MEDIUM',
          addressId: donationData.addressId,
        });
      } catch (err) {
        console.error('Error loading donation:', err);
        if (err instanceof Error) {
          if (err.message === 'Donation not found') {
            showError('Donation not found. It may have been deleted or moved.');
          } else if (err.message === 'You do not have permission to edit this donation') {
            showError('You do not have permission to edit this donation. Redirecting to details page...');
            // Redirect to details page after a short delay
            setTimeout(() => {
              router.push(`/donations/${donationId}`);
            }, 2000);
          } else if (err.message === 'You must be logged in to edit donations') {
            showError('You must be logged in to edit donations. Redirecting to login...');
            // Redirect to login page
            setTimeout(() => {
              router.push('/auth/login');
            }, 2000);
          } else {
            showError('Failed to load donation data. Please try again.');
          }
        } else {
          showError('Failed to load donation data. Please try again.');
        }
      } finally {
        setIsLoadingDonation(false);
      }
    };

    if (donationId && !initialDonation) {
      // Only load if we don't have initial data
      loadDonation();
    } else if (initialDonation) {
      // We already have the data, no need to load
      setIsLoadingDonation(false);
    }
  }, [donationId, initialDonation, user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Update form data whenever donation changes
  useEffect(() => {
    if (donation && !isLoadingDonation) {
      setFormData(prev => ({
        ...prev,
        title: donation.title || prev.title,
        description: donation.description || prev.description,
        quantity: donation.quantity?.toString() || prev.quantity,
        unit: donation.unit || prev.unit,
        category: donation.category || prev.category,
        expiryDate: donation.expiryDate ? new Date(donation.expiryDate) : prev.expiryDate,
        allergens: donation.allergens || prev.allergens,
        dietaryInfo: donation.dietaryInfo || prev.dietaryInfo,
        pickupInstructions: donation.pickupInstructions || prev.pickupInstructions,
        isFree: donation.isFree ?? prev.isFree,
        price: donation.price?.toString() || prev.price,
        currency: donation.currency || prev.currency,
        availableFrom: donation.availableFrom ? new Date(donation.availableFrom) : prev.availableFrom,
        availableUntil: donation.availableUntil ? new Date(donation.availableUntil) : prev.availableUntil,
        urgency: donation.urgency || prev.urgency,
        addressId: donation.addressId || prev.addressId,
      }));
    }
  }, [donation, isLoadingDonation]);

  // Load user addresses
  useEffect(() => {
    const loadAddresses = async () => {
      try {
        setIsLoadingAddresses(true);
        const addresses = await getUserAddresses();
        setUserAddresses(addresses);
        
        // Set default address if available and no address is selected
        if (addresses.length > 0 && !formData.addressId) {
          const defaultAddress = addresses.find(addr => addr.isDefault) || addresses[0];
          setFormData(prev => ({ ...prev, addressId: defaultAddress.id }));
        }
      } catch (err) {
        console.error('Error loading addresses:', err);
      } finally {
        setIsLoadingAddresses(false);
      }
    };

    if (user) {
      loadAddresses();
    }
  }, [user, getUserAddresses, formData.addressId]);

  const validateForm = (): boolean => {
    if (!formData.title.trim()) {
      showError('Title is required');
      return false;
    }
    if (!formData.description.trim()) {
      showError('Description is required');
      return false;
    }
    if (!formData.quantity || parseFloat(formData.quantity) <= 0) {
      showError('Valid quantity is required');
      return false;
    }
    if (!formData.category) {
      showError('Category is required');
      return false;
    }
    if (!formData.expiryDate) {
      showError('Expiry date is required');
      return false;
    }
    if (!formData.isFree && (!formData.price || parseFloat(formData.price) <= 0)) {
      showError('Price is required for non-free donations');
      return false;
    }
    if (userAddresses.length > 0 && !formData.addressId) {
      showError('Please select a pickup location');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    // Ensure category is not empty
    if (!formData.category) {
      showError('Category is required');
      return;
    }

    try {
      const donationData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        category: formData.category,
        expiryDate: formData.expiryDate?.toISOString(),
        allergens: formData.allergens,
        dietaryInfo: formData.dietaryInfo,
        pickupInstructions: formData.pickupInstructions.trim(),
        isFree: formData.isFree,
        price: formData.isFree ? undefined : parseFloat(formData.price),
        currency: formData.isFree ? undefined : formData.currency,
        availableFrom: formData.availableFrom.toISOString(),
        availableUntil: formData.availableUntil.toISOString(),
        urgency: formData.urgency,
        ...(formData.addressId && { addressId: formData.addressId }),
      };

      await updateDonation(donationId, donationData);
      success('Donation updated successfully!');
      router.push('/donations');
    } catch (err) {
      console.error('Error updating donation:', err);
      showError('Failed to update donation');
    }
  };

  const handleDelete = async () => {
    if (!donationId) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete this donation? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      await donationsService.deleteDonation(donationId);
      success('Donation deleted successfully!');
      router.push('/donations');
    } catch (error: unknown) {
      console.error('Error deleting donation:', error);
      const errorObj = error as { response?: { data?: { message?: string } }; message?: string };
      const errorMessage = errorObj?.response?.data?.message || errorObj?.message || 'Failed to delete donation. Please try again.';
      showError(errorMessage);
    }
  };

  if (isLoadingDonation) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading donation...</p>
        </div>
      </div>
    );
  }

  if (!donation) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Package className="h-12 w-12 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold mt-4">Donation Not Found</h2>
          <p className="text-muted-foreground mt-2">The donation you&apos;re looking for doesn&apos;t exist or you don&apos;t have permission to edit it.</p>
          <div className="flex gap-2 justify-center mt-4">
            <Button onClick={() => router.push('/donations')} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Donations
            </Button>
            <Button onClick={() => router.push(`/donations/${donationId}`)}>
              View Donation Details
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Check if user is the owner
  if (donation.donorId !== user?.id && donation.donor?.id !== user?.id) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Package className="h-4 w-4 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold mt-4">Access Denied</h2>
          <p className="text-muted-foreground mt-2">You don&apos;t have permission to edit this donation.</p>
          <div className="flex gap-2 justify-center mt-4">
            <Button onClick={() => router.push('/donations')} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Donations
            </Button>
            <Button onClick={() => router.push(`/donations/${donationId}`)}>
              View Donation Details
            </Button>
          </div>
        </div>
      </div>
    );
  }



  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/donations')}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Donations
          </Button>
          <h1 className="text-xl font-bold">Edit Donation</h1>
          <p className="text-muted-foreground mt-2">
            Update your donation details and make changes as needed.
          </p>

        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                label="Title"
                required
              >
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Fresh Vegetables, Homemade Bread"
                />
              </FormField>
              
              <FormField
                label="Description"
                required
              >
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the food items, condition, and any special notes"
                  rows={3}
                />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Quantity"
                  required
                >
                  <Input
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
                    placeholder="1"
                    type="number"
                    min="0.1"
                    step="0.1"
                  />
                </FormField>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Unit</label>
                  <Select
                    value={formData.unit}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, unit: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {units.map(unit => (
                        <SelectItem key={unit.value} value={unit.value}>
                          {unit.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <CategorySelector
                  selectedCategory={formData.category}
                  onSelectCategory={(value) => setFormData(prev => ({ ...prev, category: value as FormData['category'] }))}
                  categories={categories}
                />
              </div>
            </CardContent>
          </Card>

          {/* Pickup Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Pickup Location
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingAddresses ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  <p className="text-sm text-muted-foreground mt-2">Loading addresses...</p>
                </div>
              ) : userAddresses.length > 0 ? (
                <div className="space-y-3">
                  {userAddresses.map((address) => (
                    <label key={address.id} className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        name="addressId"
                        value={address.id}
                        checked={formData.addressId === address.id}
                        onChange={(e) => setFormData(prev => ({ ...prev, addressId: e.target.value }))}
                        className="text-primary"
                      />
                      <div className="flex-1">
                        <p className="font-medium">{address.label || 'Home'}</p>
                        <p className="text-sm text-muted-foreground">
                          {address.street}, {address.city}, {address.state} {address.postalCode}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-4">
                  No addresses found. Please add an address in your profile.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Additional Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Additional Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Expiry Date</label>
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
                        {formData.expiryDate ? format(formData.expiryDate, 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={formData.expiryDate}
                        onSelect={(date) => setFormData(prev => ({ ...prev, expiryDate: date }))}
                        initialFocus
                        disabled={(date: Date) => date < new Date()}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Urgency Level</label>
                  <UrgencySelector
                    selectedUrgency={formData.urgency}
                    onSelectUrgency={(value) => setFormData(prev => ({ ...prev, urgency: value as FormData['urgency'] }))}
                    urgencyLevels={urgencyLevels}
                  />
                </div>
              </div>

              <FormField
                label="Pickup Instructions"
              >
                <Textarea
                  value={formData.pickupInstructions}
                  onChange={(e) => setFormData(prev => ({ ...prev, pickupInstructions: e.target.value }))}
                  placeholder="Any special instructions for pickup (e.g., call before coming, specific time windows)"
                  rows={2}
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Pricing */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Pricing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="isFree"
                  checked={formData.isFree}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isFree: checked }))}
                />
                <label htmlFor="isFree" className="text-sm font-medium">
                  This donation is free
                </label>
              </div>

              {!formData.isFree && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    label="Price"
                    required={!formData.isFree}
                  >
                    <Input
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="0.00"
                      type="number"
                      min="0"
                      step="0.01"
                    />
                  </FormField>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">Currency</label>
                    <Select
                      value={formData.currency}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {currencies.map(currency => (
                          <SelectItem key={currency.code} value={currency.code}>
                            {currency.symbol} {currency.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-between">
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={loading}
              className="bg-destructive hover:bg-destructive/90"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Donation
            </Button>
            
            <div className="flex space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/donations')}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-primary/90"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Update Donation
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </ProtectedRoute>
  );
}
