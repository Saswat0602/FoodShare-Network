'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { 
  ArrowLeft, 
  Package, 
  Calendar, 
  MapPin, 
  Camera, 
  Clock,
  Users,
  AlertTriangle,
  CheckCircle,
  Plus,
  X
} from 'lucide-react';
import { AppDispatch } from '../../../redux/store';
import Card from '../../../components/common/Card';
import ActionButton from '../../../components/common/ActionButton';
import FormInput from '../../../components/common/FormInput';
import { useToast } from '../../../hooks/useToast';
import { cn } from '../../../lib/utils';

interface DonationFormData {
  title: string;
  description: string;
  category: string;
  quantity: number;
  unit: string;
  expiryDate: string;
  allergens: string[];
  photos: string[];
  pickupAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  availableTimeSlots: Array<{
    date: string;
    startTime: string;
    endTime: string;
  }>;
  specialInstructions: string;
  preferredRecipients: string;
  isUrgent: boolean;
}

const foodCategories = [
  { value: 'fruits', label: 'Fruits', emoji: '🍎' },
  { value: 'vegetables', label: 'Vegetables', emoji: '🥕' },
  { value: 'dairy', label: 'Dairy', emoji: '🥛' },
  { value: 'bread', label: 'Bread & Bakery', emoji: '🍞' },
  { value: 'canned', label: 'Canned Goods', emoji: '🥫' },
  { value: 'frozen', label: 'Frozen Foods', emoji: '🧊' },
  { value: 'pantry', label: 'Pantry Items', emoji: '🌾' },
  { value: 'beverages', label: 'Beverages', emoji: '🥤' },
  { value: 'snacks', label: 'Snacks', emoji: '🍪' },
  { value: 'meals', label: 'Ready Meals', emoji: '🍱' },
  { value: 'other', label: 'Other', emoji: '📦' },
];

const commonAllergens = [
  'Nuts', 'Dairy', 'Gluten', 'Eggs', 'Soy', 'Fish', 'Shellfish', 'Sesame'
];

const units = [
  'lbs', 'kg', 'pieces', 'bags', 'boxes', 'containers', 'servings'
];

export default function CreateDonationPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { success, error } = useToast();
  
  const [formData, setFormData] = useState<DonationFormData>({
    title: '',
    description: '',
    category: '',
    quantity: 1,
    unit: 'lbs',
    expiryDate: '',
    allergens: [],
    photos: [],
    pickupAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
    },
    availableTimeSlots: [
      {
        date: '',
        startTime: '',
        endTime: '',
      }
    ],
    specialInstructions: '',
    preferredRecipients: '',
    isUrgent: false,
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const updateFormData = (field: keyof DonationFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const updateAddress = (field: keyof DonationFormData['pickupAddress'], value: string) => {
    setFormData(prev => ({
      ...prev,
      pickupAddress: { ...prev.pickupAddress, [field]: value }
    }));
  };

  const addTimeSlot = () => {
    setFormData(prev => ({
      ...prev,
      availableTimeSlots: [
        ...prev.availableTimeSlots,
        { date: '', startTime: '', endTime: '' }
      ]
    }));
  };

  const removeTimeSlot = (index: number) => {
    setFormData(prev => ({
      ...prev,
      availableTimeSlots: prev.availableTimeSlots.filter((_, i) => i !== index)
    }));
  };

  const updateTimeSlot = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      availableTimeSlots: prev.availableTimeSlots.map((slot, i) => 
        i === index ? { ...slot, [field]: value } : slot
      )
    }));
  };

  const toggleAllergen = (allergen: string) => {
    setFormData(prev => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter(a => a !== allergen)
        : [...prev.allergens, allergen]
    }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      success('Donation created successfully!');
      router.push('/donations');
    } catch (err: any) {
      error(err.message || 'Failed to create donation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return formData.title.trim() && formData.description.trim() && formData.category && formData.quantity > 0;
      case 2:
        return formData.expiryDate && formData.pickupAddress.street && formData.pickupAddress.city;
      case 3:
        return formData.availableTimeSlots.some(slot => slot.date && slot.startTime && slot.endTime);
      case 4:
        return true;
      default:
        return false;
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Package className="h-12 w-12 mx-auto text-green-600" />
        <h2 className="text-2xl font-bold">Food Details</h2>
        <p className="text-muted-foreground">Tell us about the food you want to donate</p>
      </div>

      <div className="space-y-4">
        <FormInput
          label="Donation Title"
          placeholder="e.g., Fresh vegetables from garden"
          value={formData.title}
          onChange={(value) => updateFormData('title', value)}
          required
        />

        <FormInput
          label="Description"
          type="textarea"
          placeholder="Describe the food items, condition, and any relevant details..."
          value={formData.description}
          onChange={(value) => updateFormData('description', value)}
          rows={3}
          required
        />

        <div>
          <label className="block text-sm font-medium mb-3">Food Category</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {foodCategories.map((category) => (
              <button
                key={category.value}
                onClick={() => updateFormData('category', category.value)}
                className={cn(
                  'p-3 border-2 rounded-lg text-center transition-all',
                  formData.category === category.value
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                )}
              >
                <div className="text-2xl mb-1">{category.emoji}</div>
                <div className="text-sm font-medium">{category.label}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormInput
            label="Quantity"
            type="number"
            value={formData.quantity.toString()}
            onChange={(value) => updateFormData('quantity', parseInt(value) || 1)}
            min={1}
            required
          />
          
          <div>
            <label className="block text-sm font-medium mb-2">Unit</label>
            <select
              value={formData.unit}
              onChange={(e) => updateFormData('unit', e.target.value)}
              className="w-full border border-input bg-background px-3 py-2 rounded-md text-sm"
            >
              {units.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 p-4 border border-orange-200 bg-orange-50 rounded-lg">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          <div className="text-sm text-orange-700">
            Please ensure all food items are safe for consumption and follow local food safety guidelines.
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Calendar className="h-12 w-12 mx-auto text-blue-600" />
        <h2 className="text-2xl font-bold">Expiry & Location</h2>
        <p className="text-muted-foreground">When does it expire and where can it be picked up?</p>
      </div>

      <div className="space-y-4">
        <FormInput
          label="Expiry Date"
          type="date"
          value={formData.expiryDate}
          onChange={(value) => updateFormData('expiryDate', value)}
          min={new Date().toISOString().split('T')[0]}
          required
        />

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="urgent"
            checked={formData.isUrgent}
            onChange={(e) => updateFormData('isUrgent', e.target.checked)}
            className="rounded border-gray-300"
          />
          <label htmlFor="urgent" className="text-sm font-medium">
            This donation is urgent (expires within 24 hours)
          </label>
        </div>

        <div>
          <h3 className="text-lg font-medium mb-3">Pickup Address</h3>
          <div className="space-y-3">
            <FormInput
              label="Street Address"
              placeholder="123 Main Street"
              value={formData.pickupAddress.street}
              onChange={(value) => updateAddress('street', value)}
              required
            />
            
            <div className="grid grid-cols-2 gap-3">
              <FormInput
                label="City"
                placeholder="City"
                value={formData.pickupAddress.city}
                onChange={(value) => updateAddress('city', value)}
                required
              />
              <FormInput
                label="State"
                placeholder="State"
                value={formData.pickupAddress.state}
                onChange={(value) => updateAddress('state', value)}
                required
              />
            </div>
            
            <FormInput
              label="ZIP Code"
              placeholder="12345"
              value={formData.pickupAddress.zipCode}
              onChange={(value) => updateAddress('zipCode', value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-3">Known Allergens</label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {commonAllergens.map((allergen) => (
              <button
                key={allergen}
                onClick={() => toggleAllergen(allergen)}
                className={cn(
                  'p-2 border rounded-lg text-sm transition-all',
                  formData.allergens.includes(allergen)
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                )}
              >
                {allergen}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Clock className="h-12 w-12 mx-auto text-purple-600" />
        <h2 className="text-2xl font-bold">Availability</h2>
        <p className="text-muted-foreground">When can recipients pick up the donation?</p>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium">Available Time Slots</label>
            <ActionButton
              variant="outline"
              size="sm"
              onClick={addTimeSlot}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Slot
            </ActionButton>
          </div>
          
          <div className="space-y-3">
            {formData.availableTimeSlots.map((slot, index) => (
              <Card key={index} className="p-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Time Slot {index + 1}</span>
                    {formData.availableTimeSlots.length > 1 && (
                      <ActionButton
                        variant="ghost"
                        size="sm"
                        onClick={() => removeTimeSlot(index)}
                      >
                        <X className="h-4 w-4" />
                      </ActionButton>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3">
                    <FormInput
                      label="Date"
                      type="date"
                      value={slot.date}
                      onChange={(value) => updateTimeSlot(index, 'date', value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                    <FormInput
                      label="Start Time"
                      type="time"
                      value={slot.startTime}
                      onChange={(value) => updateTimeSlot(index, 'startTime', value)}
                    />
                    <FormInput
                      label="End Time"
                      type="time"
                      value={slot.endTime}
                      onChange={(value) => updateTimeSlot(index, 'endTime', value)}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <FormInput
          label="Special Pickup Instructions"
          type="textarea"
          placeholder="e.g., Use side entrance, ring doorbell twice, available in refrigerator on porch..."
          value={formData.specialInstructions}
          onChange={(value) => updateFormData('specialInstructions', value)}
          rows={3}
        />
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <CheckCircle className="h-12 w-12 mx-auto text-green-600" />
        <h2 className="text-2xl font-bold">Final Details</h2>
        <p className="text-muted-foreground">Review your donation and add final touches</p>
      </div>

      <div className="space-y-4">
        <FormInput
          label="Preferred Recipients (Optional)"
          type="textarea"
          placeholder="e.g., Families with children, elderly residents, local food banks..."
          value={formData.preferredRecipients}
          onChange={(value) => updateFormData('preferredRecipients', value)}
          rows={2}
        />

        <div>
          <label className="block text-sm font-medium mb-3">Add Photos (Optional)</label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            <Camera className="h-8 w-8 mx-auto text-gray-400 mb-2" />
            <p className="text-sm text-gray-500 mb-2">
              Upload photos to help recipients see what you're offering
            </p>
            <ActionButton variant="outline" size="sm">
              Choose Photos
            </ActionButton>
          </div>
        </div>

        {/* Summary */}
        <Card className="bg-green-50 border-green-200">
          <div className="space-y-3">
            <h3 className="font-semibold text-green-900">Donation Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-green-700">Food:</span>
                <span className="text-green-900 font-medium">{formData.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-700">Quantity:</span>
                <span className="text-green-900 font-medium">
                  {formData.quantity} {formData.unit}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-700">Category:</span>
                <span className="text-green-900 font-medium capitalize">{formData.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-700">Expires:</span>
                <span className="text-green-900 font-medium">
                  {formData.expiryDate && new Date(formData.expiryDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-700">Time Slots:</span>
                <span className="text-green-900 font-medium">
                  {formData.availableTimeSlots.filter(s => s.date).length} available
                </span>
              </div>
              {formData.allergens.length > 0 && (
                <div className="flex justify-between">
                  <span className="text-green-700">Allergens:</span>
                  <span className="text-green-900 font-medium">
                    {formData.allergens.join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <ActionButton
            variant="outline"
            size="icon"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-4 w-4" />
          </ActionButton>
          
          <div>
            <h1 className="text-3xl font-bold">Create Donation</h1>
            <p className="text-muted-foreground">
              Share food with your community
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Step {currentStep} of {totalSteps}
            </span>
            <span className="text-sm text-muted-foreground">
              {Math.round((currentStep / totalSteps) * 100)}% Complete
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-green-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / totalSteps) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="max-w-2xl mx-auto">
          <Card className="p-8">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {currentStep === 1 && renderStep1()}
              {currentStep === 2 && renderStep2()}
              {currentStep === 3 && renderStep3()}
              {currentStep === 4 && renderStep4()}
            </motion.div>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <ActionButton
              variant="outline"
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
            >
              Previous
            </ActionButton>

            {currentStep < totalSteps ? (
              <ActionButton
                onClick={() => setCurrentStep(currentStep + 1)}
                disabled={!canProceedToNext()}
              >
                Next Step
              </ActionButton>
            ) : (
              <ActionButton
                onClick={handleSubmit}
                disabled={!canProceedToNext() || isSubmitting}
                loading={isSubmitting}
              >
                Create Donation
              </ActionButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}