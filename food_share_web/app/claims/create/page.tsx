"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { useDispatch, useSelector } from "react-redux"
import { 
  ArrowLeft, 
  Package, 
  Calendar, 
  MapPin, 
  Star,
  Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { createClaim } from "@/redux/slices/claimsSlice"
import { fetchDonations } from "@/redux/slices/donationsSlice"
import { useToast } from "@/hooks/useToast"
import { CreateClaimSkeleton } from "@/components/loader"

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

export default function CreateClaimPage() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { showToast } = useToast();
  
  const { donations, isLoading: donationsLoading } = useSelector((state: RootState) => state.donations);
  const { isLoading: claimLoading, error } = useSelector((state: RootState) => state.claims);
  
  const [formData, setFormData] = useState<ClaimFormData>({
    donationId: '',
    requestedQuantity: 1,
    pickupDate: '',
    pickupTime: '',
    notes: '',
    urgencyLevel: 'medium',
    intendedUse: '',
    recipientCount: 1,
  });
  
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 3;

  // Fetch available donations on component mount
  useEffect(() => {
    dispatch(fetchDonations({ status: 'available' }));
  }, [dispatch]);

  // Handle errors
  useEffect(() => {
    if (error) {
      showToast({ message: error, type: 'destructive' });
    }
  }, [error, showToast]);

  const updateFormData = (field: keyof ClaimFormData, value: unknown) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const selectedDonation = donations.find(d => d.id === formData.donationId);

  const formatTimeSlot = (slot: Record<string, unknown>) => {
    const date = (typeof slot.date === 'string' ? slot.date : 
                  typeof slot.startDate === 'string' ? slot.startDate : 
                  new Date().toISOString().split('T')[0]);
    const startTime = (typeof slot.startTime === 'string' ? slot.startTime : '09:00');
    const endTime = (typeof slot.endTime === 'string' ? slot.endTime : '17:00');
    const dateObj = new Date(date);
    return {
      label: `${dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} ${startTime} - ${endTime}`,
      value: `${date}T${startTime}`,
      date: date,
      time: startTime,
    };
  };

  const handleSubmit = async () => {
    if (!selectedDonation) {
      showToast({ message: 'Please select a donation', type: 'destructive' });
      return;
    }

    try {
      const claimData = {
        donationId: formData.donationId,
        requestedQuantity: formData.requestedQuantity,
        pickupDate: formData.pickupDate,
        pickupTime: formData.pickupTime,
        notes: formData.notes,
        urgencyLevel: formData.urgencyLevel,
        intendedUse: formData.intendedUse,
        recipientCount: formData.recipientCount,
      };

      await dispatch(createClaim(claimData)).unwrap();
      showToast({ message: 'Claim created successfully!', type: 'success' });
      router.push('/claims');
    } catch (error) {
              const errorMessage = error instanceof Error ? error.message : 'Failed to create claim';
              showToast({ message: errorMessage, type: 'destructive' });
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.donationId && formData.requestedQuantity > 0;
      case 2:
        return formData.pickupDate && formData.pickupTime;
      case 3:
        return formData.intendedUse && formData.recipientCount > 0;
      default:
        return false;
    }
  };

  if (donationsLoading) {
    return <CreateClaimSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create Claim</h1>
          <p className="text-gray-600 mt-2">Request food from available donations</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step <= currentStep 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-600'
              }`}>
                {step}
              </div>
              {step < 3 && (
                <div className={`w-16 h-1 mx-2 ${
                  step < currentStep ? 'bg-blue-600' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-sm text-gray-600">
          <span>Select Donation</span>
          <span>Pickup Details</span>
          <span>Additional Info</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>
                {currentStep === 1 && "Step 1: Select Donation"}
                {currentStep === 2 && "Step 2: Pickup Details"}
                {currentStep === 3 && "Step 3: Additional Information"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Step 1: Select Donation */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Available Donations
                    </label>
                    {donations.length === 0 ? (
                      <div className="text-center py-8">
                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">No available donations found</p>
                        <Button 
                          variant="outline" 
                          className="mt-4"
                          onClick={() => router.push('/donations')}
                        >
                          Browse All Donations
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-96 overflow-y-auto">
                        {donations.map((donation) => (
                          <div
                            key={donation.id}
                            className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                              formData.donationId === donation.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                            onClick={() => updateFormData('donationId', donation.id)}
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center relative overflow-hidden">
                                {'image' in donation && donation.image && typeof donation.image === 'string' ? (
                                  <Image 
                                    src={donation.image} 
                                    alt={donation.title}
                                    fill
                                    className="object-cover rounded-lg"
                                    sizes="64px"
                                  />
                                ) : (
                                  <Package className="w-6 h-6 text-gray-400" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-gray-900 truncate">
                                  {donation.title}
                                </h3>
                                <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                                  {donation.description}
                                </p>
                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                                  <span>{donation.quantity} {donation.unit}</span>
                                  <span>•</span>
                                  <span>{donation.category}</span>
                                  <span>•</span>
                                  <span>Expires: {donation.expiryDate ? new Date(donation.expiryDate).toLocaleDateString() : 'No expiry'}</span>
                                </div>
                                {donation.donor && (
                                  <div className="flex items-center gap-2 mt-2">
                                    <span className="text-sm text-gray-500">Donor:</span>
                                    <span className="text-sm font-medium text-gray-900">
                                      {'name' in donation.donor ? String(donation.donor.name) : 'Unknown Donor'}
                                    </span>
                                    {'rating' in donation.donor && (donation.donor as { rating?: number }).rating && (
                                      <div className="flex items-center gap-1">
                                        <Star className="w-3 h-3 text-yellow-400 fill-current" />
                                        <span className="text-xs text-gray-600">
                                          {(donation.donor as { rating?: number }).rating}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {selectedDonation && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Requested Quantity
                      </label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          max={
                            ('availableQuantity' in selectedDonation && typeof selectedDonation.availableQuantity === 'number' 
                              ? selectedDonation.availableQuantity 
                              : selectedDonation.quantity)
                          }
                          value={formData.requestedQuantity}
                          onChange={(e) => updateFormData('requestedQuantity', parseInt(e.target.value) || 1)}
                          className="w-24"
                        />
                        <span className="text-sm text-gray-600">
                          of {('availableQuantity' in selectedDonation && typeof selectedDonation.availableQuantity === 'number' 
                              ? selectedDonation.availableQuantity 
                              : selectedDonation.quantity)} {selectedDonation.unit}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Step 2: Pickup Details */}
              {currentStep === 2 && selectedDonation && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pickup Date
                      </label>
                      <Input
                        type="date"
                        value={formData.pickupDate}
                        onChange={(e) => updateFormData('pickupDate', e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Pickup Time
                      </label>
                      <Input
                        type="time"
                        value={formData.pickupTime}
                        onChange={(e) => updateFormData('pickupTime', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pickup Location
                    </label>
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>
                          {'pickupAddress' in selectedDonation && selectedDonation.pickupAddress ? 
                            `${(selectedDonation.pickupAddress as { street: string; city: string; state: string; zipCode: string }).street}, ${(selectedDonation.pickupAddress as { street: string; city: string; state: string; zipCode: string }).city}, ${(selectedDonation.pickupAddress as { street: string; city: string; state: string; zipCode: string }).state} ${(selectedDonation.pickupAddress as { street: string; city: string; state: string; zipCode: string }).zipCode}` :
                            'Address not available'
                          }
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Available Time Slots
                    </label>
                    {'availableTimeSlots' in selectedDonation && selectedDonation.availableTimeSlots && (selectedDonation.availableTimeSlots as unknown[]).length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {(selectedDonation.availableTimeSlots as unknown[]).map((slot, index) => {
                          const formattedSlot = formatTimeSlot(slot as unknown as Record<string, unknown>);
                          return (
                            <div
                              key={index}
                              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                                formData.pickupDate === (slot && typeof slot === 'object' && 'date' in slot ? (slot as { date: string }).date : '') && formData.pickupTime === (slot && typeof slot === 'object' && 'startTime' in slot ? (slot as { startTime: string }).startTime : '')
                                  ? 'border-blue-500 bg-blue-50'
                                  : 'border-gray-200 hover:border-gray-300'
                              }`}
                              onClick={() => {
                                updateFormData('pickupDate', slot && typeof slot === 'object' && 'date' in slot ? (slot as { date: string }).date : '');
                                updateFormData('pickupTime', slot && typeof slot === 'object' && 'startTime' in slot ? (slot as { startTime: string }).startTime : '');
                              }}
                            >
                              <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span className="text-sm">{formattedSlot.label}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No specific time slots available</p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Additional Information */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Urgency Level
                    </label>
                    <Select
                      value={formData.urgencyLevel}
                      onValueChange={(value: 'low' | 'medium' | 'high') => updateFormData('urgencyLevel', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low - Can wait a few days</SelectItem>
                        <SelectItem value="medium">Medium - Need within 1-2 days</SelectItem>
                        <SelectItem value="high">High - Need immediately</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Intended Use
                    </label>
                    <Textarea
                      placeholder="Describe how you plan to use this food..."
                      value={formData.intendedUse}
                      onChange={(e) => updateFormData('intendedUse', e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Number of Recipients
                    </label>
                    <Input
                      type="number"
                      min="1"
                      value={formData.recipientCount}
                      onChange={(e) => updateFormData('recipientCount', parseInt(e.target.value) || 1)}
                      className="w-32"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Additional Notes
                    </label>
                    <Textarea
                      placeholder="Any special requirements or notes for the donor..."
                      value={formData.notes}
                      onChange={(e) => updateFormData('notes', e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex justify-between pt-6">
                <Button
                  variant="outline"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                >
                  Previous
                </Button>
                
                {currentStep < totalSteps ? (
                  <Button
                    onClick={nextStep}
                    disabled={!isStepValid()}
                  >
                    Next
                  </Button>
                ) : (
                  <Button
                    onClick={handleSubmit}
                    disabled={!isStepValid() || claimLoading}
                  >
                    {claimLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating Claim...
                      </>
                    ) : (
                      'Create Claim'
                    )}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Claim Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedDonation ? (
                <>
                  <div>
                    <h4 className="font-medium text-gray-900">{selectedDonation.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{selectedDonation.description}</p>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quantity:</span>
                      <span className="font-medium">{formData.requestedQuantity} {selectedDonation.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-medium">{selectedDonation.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Expires:</span>
                      <span className="font-medium">{selectedDonation.expiryDate ? new Date(selectedDonation.expiryDate).toLocaleDateString() : 'No expiry'}</span>
                    </div>
                    {formData.pickupDate && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Pickup:</span>
                        <span className="font-medium">
                          {new Date(formData.pickupDate).toLocaleDateString()} at {formData.pickupTime}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">Urgency:</span>
                      <span className="font-medium capitalize">{formData.urgencyLevel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Recipients:</span>
                      <span className="font-medium">{formData.recipientCount}</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Select a donation to see summary</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
