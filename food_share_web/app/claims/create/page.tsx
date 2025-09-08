'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Package, Clock, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Donation } from '@/types/donations';
import { CreateClaimData } from '@/types/claims';
import donationsService from '../../../services/donationsService';
import claimsService from '../../../services/claimsService';
import { useToast } from '@/hooks/useToast';

export default function CreateClaimPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const donationId = searchParams.get('donationId');
  const { user } = useSelector((state: RootState) => state.auth);
  const { success, error: showError } = useToast();

  const [donation, setDonation] = useState<Donation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form data
  const [formData, setFormData] = useState<CreateClaimData>({
    donationId: donationId || '',
    requestedQuantity: undefined,
    preferredPickupTime: '',
    requirements: '',
    notes: '',
  });

  const loadDonation = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await donationsService.getDonationById(donationId!);
      if (response.donation) {
        setDonation(response.donation);
        setFormData(prev => ({
          ...prev,
          requestedQuantity: response.donation.quantity,
        }));
      }
    } catch (err) {
      console.error('Error loading donation:', err);
      showError('Failed to load donation details');
      router.push('/donations');
    } finally {
      setIsLoading(false);
    }
  }, [donationId, showError, router]);

  useEffect(() => {
    if (donationId) {
      loadDonation();
    } else {
      showError('No donation ID provided');
      router.push('/donations');
    }
  }, [donationId, router, showError, loadDonation]);

  const handleInputChange = (field: keyof CreateClaimData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!donation || !user) return;

    // Validation
    if (!formData.requestedQuantity || formData.requestedQuantity <= 0) {
      showError('Please enter a valid quantity');
      return;
    }

    if (formData.requestedQuantity > donation.quantity) {
      showError('Requested quantity cannot exceed available quantity');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const claim = await claimsService.createClaim({
        ...formData,
        requestedQuantity: formData.requestedQuantity,
        preferredPickupTime: formData.preferredPickupTime || undefined,
        requirements: formData.requirements || undefined,
        notes: formData.notes || undefined,
      });

      if (claim.success) {
        success('Your claim has been submitted successfully! The donor will be notified and can accept or reject your claim.');
        // Redirect to the newly created claim details page
        if (claim.claim?.id) {
          router.push(`/claims/${claim.claim.id}`);
        } else {
          // Fallback to claims list if claim ID is not available
          router.push('/claims');
        }
      } else {
        showError(claim.message || 'Failed to submit claim. Please try again.');
      }
    } catch (error) {
      console.error('Error creating claim:', error);
      showError('Failed to submit claim. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading donation details...</p>
        </div>
      </div>
    );
  }

  if (!donation) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-destructive mb-4">Donation Not Found</h1>
          <p className="text-muted-foreground mb-6">The donation you&apos;re trying to claim could not be found.</p>
          <Button onClick={() => router.push('/donations')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Donations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Create Claim</h1>
          <p className="text-muted-foreground">Submit a claim for this donation</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Donation Info */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Donation Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{donation.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{donation.description}</p>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Available Quantity</span>
                  <span className="font-medium">{donation.quantity} {donation.unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Category</span>
                  <span className="font-medium">{donation.category}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Status</span>
                  <span className={cn(
                    "font-medium text-xs px-2 py-1 rounded",
                    donation.status === 'ACTIVE' && "bg-green-100 text-green-700",
                    donation.status === 'CLAIMED' && "bg-blue-100 text-blue-700",
                    donation.status === 'EXPIRED' && "bg-red-100 text-red-700"
                  )}>
                    {donation.status}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Claim Form */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Claim Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Requested Quantity */}
                <div className="space-y-2">
                  <Label htmlFor="quantity">Requested Quantity *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="0.1"
                    max={donation.quantity}
                    step="0.1"
                    value={formData.requestedQuantity || ''}
                    onChange={(e) => handleInputChange('requestedQuantity', parseFloat(e.target.value) || 0)}
                    placeholder="Enter quantity"
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Available: {donation.quantity} {donation.unit}
                  </p>
                </div>

                {/* Preferred Pickup Time */}
                <div className="space-y-2">
                  <Label htmlFor="pickupTime" className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Preferred Pickup Time
                  </Label>
                  <Input
                    id="pickupTime"
                    value={formData.preferredPickupTime}
                    onChange={(e) => handleInputChange('preferredPickupTime', e.target.value)}
                    placeholder="e.g., Tomorrow morning, Weekend, etc."
                  />
                </div>

                {/* Special Requirements */}
                <div className="space-y-2">
                  <Label htmlFor="requirements" className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    Special Requirements
                  </Label>
                  <Textarea
                    id="requirements"
                    value={formData.requirements}
                    onChange={(e) => handleInputChange('requirements', e.target.value)}
                    placeholder="Any special requirements or instructions..."
                    rows={3}
                  />
                </div>

                {/* Additional Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Additional Notes</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => handleInputChange('notes', e.target.value)}
                    placeholder="Any additional information for the donor..."
                    rows={3}
                  />
                </div>

                {/* Submit Button */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.back()}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Claim'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}