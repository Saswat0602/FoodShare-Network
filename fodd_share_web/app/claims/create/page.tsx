'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { 
  ArrowLeft, 
  User, 
  Package, 
  MapPin, 
  Clock, 
  MessageSquare,
  CheckCircle,
  Calendar
} from 'lucide-react';
import { AppDispatch } from '../../../redux/store';
import { createClaim } from '../../../redux/slices/claimsSlice';
import Card from '../../../components/common/Card';
import ActionButton from '../../../components/common/ActionButton';
import FormInput from '../../../components/common/FormInput';
import { useToast } from '../../../hooks/useToast';
import { cn } from '../../../lib/utils';

interface ClaimFormData {
  donationId: string;
  requestedQuantity: number;
  pickupDate: string;
  pickupTime: string;
  notes: string;
  urgencyLevel: 'low' | 'medium' | 'high';
  intendedUse: string;
  recipientCount: number;
}

// Mock donation data - replace with actual API call
const mockDonation = {
  id: 'don-123',
  title: 'Fresh Vegetables & Fruits',
  description: 'Organic vegetables and seasonal fruits from local farm',
  quantity: 50,
  unit: 'lbs',
  availableQuantity: 35,
  category: 'vegetables',
  expiryDate: '2024-01-25',
  donor: {
    name: 'Green Valley Farm',
    rating: 4.8,
    location: '123 Farm Road, Countryside',
  },
  pickupAddress: {
    street: '123 Farm Road',
    city: 'Countryside',
    state: 'CA',
    zipCode: '90210',
  },
  availableTimeSlots: [
    { id: '1', date: '2024-01-22', startTime: '09:00', endTime: '12:00' },
    { id: '2', date: '2024-01-22', startTime: '14:00', endTime: '17:00' },
    { id: '3', date: '2024-01-23', startTime: '10:00', endTime: '15:00' },
  ],
};

export default function CreateClaimPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { success, error } = useToast();
  
  const [formData, setFormData] = useState<ClaimFormData>({
    donationId: mockDonation.id,
    requestedQuantity: 1,
    pickupDate: '',
    pickupTime: '',
    notes: '',
    urgencyLevel: 'medium',
    intendedUse: '',
    recipientCount: 1,
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  const updateFormData = (field: keyof ClaimFormData, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const formatTimeSlot = (slot: { date: string; startTime: string; endTime: string }) => {
    const date = new Date(slot.date);
    return {
      label: `${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} ${slot.startTime} - ${slot.endTime}`,
      value: `${slot.date}T${slot.startTime}`,
      date: slot.date,
      time: slot.startTime,
    };
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    
    try {
      await dispatch(createClaim({
        ...formData,
        pickupDateTime: `${formData.pickupDate}T${formData.pickupTime}`,
      })).unwrap();
      
      success('Claim submitted successfully!');
      router.push('/claims');
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Failed to submit claim');
    } finally {
      setIsSubmitting(false);
    }
  };

  const canProceedToNext = () => {
    switch (currentStep) {
      case 1:
        return formData.requestedQuantity > 0 && formData.requestedQuantity <= mockDonation.availableQuantity;
      case 2:
        return formData.pickupDate && formData.pickupTime;
      case 3:
        return formData.intendedUse.trim().length > 0;
      default:
        return false;
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Package className="h-12 w-12 mx-auto text-blue-600" />
        <h2 className="text-2xl font-bold">Donation Details</h2>
        <p className="text-muted-foreground">Review the donation and specify your claim</p>
      </div>

      {/* Donation Info */}
      <Card className="bg-blue-50 border-blue-200">
        <div className="space-y-4">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 bg-blue-200 rounded-lg flex items-center justify-center">
              <Package className="h-8 w-8 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg">{mockDonation.title}</h3>
              <p className="text-muted-foreground">{mockDonation.description}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-blue-700">
                <span>Available: {mockDonation.availableQuantity} {mockDonation.unit}</span>
                <span>•</span>
                <span>Expires: {new Date(mockDonation.expiryDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 bg-white rounded-lg">
            <User className="h-5 w-5 text-blue-600" />
            <div>
              <div className="font-medium">{mockDonation.donor.name}</div>
              <div className="text-sm text-muted-foreground">
                ⭐ {mockDonation.donor.rating} • {mockDonation.donor.location}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Claim Details */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Quantity Requested ({mockDonation.unit})
          </label>
          <div className="relative">
            <FormInput
              type="number"
              value={formData.requestedQuantity.toString()}
              onChange={(value) => updateFormData('requestedQuantity', parseInt(value) || 0)}
              placeholder={`1 - ${mockDonation.availableQuantity}`}
              min={1}
              max={mockDonation.availableQuantity}
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
              / {mockDonation.availableQuantity} available
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Urgency Level</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'low', label: 'Low', color: 'border-green-500 bg-green-50 text-green-700' },
              { value: 'medium', label: 'Medium', color: 'border-yellow-500 bg-yellow-50 text-yellow-700' },
              { value: 'high', label: 'High', color: 'border-red-500 bg-red-50 text-red-700' },
            ].map((urgency) => (
              <button
                key={urgency.value}
                onClick={() => updateFormData('urgencyLevel', urgency.value)}
                className={cn(
                  'p-3 border-2 rounded-lg text-center font-medium transition-all',
                  formData.urgencyLevel === urgency.value
                    ? urgency.color
                    : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
                )}
              >
                {urgency.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Number of Recipients</label>
          <FormInput
            type="number"
            value={formData.recipientCount.toString()}
            onChange={(value) => updateFormData('recipientCount', parseInt(value) || 1)}
            placeholder="How many people will this feed?"
            min={1}
          />
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <Calendar className="h-12 w-12 mx-auto text-green-600" />
        <h2 className="text-2xl font-bold">Pickup Schedule</h2>
        <p className="text-muted-foreground">Choose when you&apos;d like to collect the donation</p>
      </div>

      {/* Location Info */}
      <Card className="bg-green-50 border-green-200">
        <div className="flex items-center gap-3">
          <MapPin className="h-6 w-6 text-green-600" />
          <div>
            <div className="font-medium">Pickup Location</div>
            <div className="text-sm text-muted-foreground">
              {mockDonation.pickupAddress.street}, {mockDonation.pickupAddress.city}, {mockDonation.pickupAddress.state}
            </div>
          </div>
        </div>
      </Card>

      {/* Time Slots */}
      <div>
        <label className="block text-sm font-medium mb-3">Available Time Slots</label>
        <div className="space-y-2">
          {mockDonation.availableTimeSlots.map((slot) => {
            const formatted = formatTimeSlot(slot);
            const isSelected = formData.pickupDate === formatted.date && formData.pickupTime === formatted.time;
            
            return (
              <button
                key={slot.id}
                onClick={() => {
                  updateFormData('pickupDate', formatted.date);
                  updateFormData('pickupTime', formatted.time);
                }}
                className={cn(
                  'w-full p-4 border-2 rounded-lg text-left transition-all',
                  isSelected
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                )}
              >
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5" />
                  <div>
                    <div className="font-medium">{formatted.label}</div>
                    <div className="text-sm text-muted-foreground">
                      Estimated pickup duration: 15-30 minutes
                    </div>
                  </div>
                  {isSelected && <CheckCircle className="h-5 w-5 text-green-600 ml-auto" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <MessageSquare className="h-12 w-12 mx-auto text-purple-600" />
        <h2 className="text-2xl font-bold">Additional Information</h2>
        <p className="text-muted-foreground">Help us understand your needs better</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">
            Intended Use <span className="text-red-500">*</span>
          </label>
          <FormInput
            type="textarea"
            value={formData.intendedUse}
            onChange={(value) => updateFormData('intendedUse', value)}
            placeholder="How will you use this donation? (e.g., family meals, community kitchen, food pantry)"
            rows={3}
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Special Notes</label>
          <FormInput
            type="textarea"
            value={formData.notes}
            onChange={(value) => updateFormData('notes', value)}
            placeholder="Any special requirements, dietary restrictions, or additional information..."
            rows={3}
          />
        </div>
      </div>

      {/* Summary */}
      <Card className="bg-purple-50 border-purple-200">
        <div className="space-y-3">
          <h3 className="font-semibold text-purple-900">Claim Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-purple-700">Quantity:</span>
              <span className="text-purple-900 font-medium">
                {formData.requestedQuantity} {mockDonation.unit}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-700">Pickup:</span>
              <span className="text-purple-900 font-medium">
                {formData.pickupDate && new Date(formData.pickupDate).toLocaleDateString()} at {formData.pickupTime}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-700">Recipients:</span>
              <span className="text-purple-900 font-medium">{formData.recipientCount} people</span>
            </div>
            <div className="flex justify-between">
              <span className="text-purple-700">Priority:</span>
              <span className={cn(
                'font-medium capitalize',
                formData.urgencyLevel === 'high' ? 'text-red-600' :
                formData.urgencyLevel === 'medium' ? 'text-yellow-600' : 'text-green-600'
              )}>
                {formData.urgencyLevel}
              </span>
            </div>
          </div>
        </div>
      </Card>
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
            <h1 className="text-3xl font-bold">Create Claim</h1>
            <p className="text-muted-foreground">
              Request food donation from the community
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
              className="bg-blue-600 h-2 rounded-full"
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
                Submit Claim
              </ActionButton>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
