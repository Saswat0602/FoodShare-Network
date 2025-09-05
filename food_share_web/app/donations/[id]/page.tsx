'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, MapPin, ArrowLeft, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Donation } from '@/types/donations';
import donationsService from '../../../services/donationsService';
import claimsService from '../../../services/claimsService';
import { useToast } from '@/hooks/useToast';
import ActionButton from '@/components/common/ActionButton';
import StatusBadge from '@/components/common/StatusBadge';

export default function DonationDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const donationId = params.id as string;
  const { user } = useSelector((state: RootState) => state.auth);
  const { success, error: showError } = useToast();

  const [donation, setDonation] = useState<Donation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isClaiming, setIsClaiming] = useState(false);

  useEffect(() => {
    const loadDonation = async () => {
      try {
        setIsLoading(true);
        const response = await donationsService.getDonationById(donationId);
        setDonation(response.donation);
      } catch (err) {
        console.error('Error loading donation:', err);
        showError('Failed to load donation details');
      } finally {
        setIsLoading(false);
      }
    };

    if (donationId) {
      loadDonation();
    }
  }, [donationId, showError]);

  const getExpiryStatus = () => {
    if (!donation?.expiryDate) return null;
    
    const expiryDate = new Date(donation.expiryDate);
    const now = new Date();
    const timeDiff = expiryDate.getTime() - now.getTime();
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    
    if (daysDiff < 0) {
      return { status: 'expired', message: 'Expired', color: 'text-red-600' };
    } else if (daysDiff <= 1) {
      return { status: 'expiring', message: 'Expires soon!', color: 'text-orange-600' };
    } else if (daysDiff <= 3) {
      return { status: 'warning', message: 'Expires in 3 days', color: 'text-yellow-600' };
    }
    return null;
  };

  const getDonorName = (): string => {
    if (!donation?.donor) return 'Unknown Donor';
    
    const donor = donation.donor;
    if (donor.profile?.displayName) {
      return donor.profile.displayName;
    }
    
    if (donor.profile?.firstName || donor.profile?.lastName) {
      const firstName = donor.profile.firstName || '';
      const lastName = donor.profile.lastName || '';
      return `${firstName} ${lastName}`.trim() || 'Anonymous Donor';
    }
    
    if (donor.profile?.organizationName) {
      return donor.profile.organizationName;
    }
    
    return 'Anonymous Donor';
  };

  const getLocation = (): string => {
    const address = donation?.address;
    if (!address) return 'Location not available';
    
    const parts = [];
    if (address.street) parts.push(address.street);
    if (address.city) parts.push(address.city);
    if (address.state) parts.push(address.state);
    
    return parts.length > 0 ? parts.join(', ') : 'Location not specified';
  };

  const handleClaim = async () => {
    if (!donation?.id) return;

    try {
      setIsClaiming(true);
      
      const claim = await claimsService.createClaim({
        donationId: donation.id,
        notes: `Claim for ${donation.title}`,
      });

      if (claim.success) {
        success('Your claim has been submitted successfully! The donor will be notified and can accept or reject your claim.');
        // Optionally redirect to claims page
        // router.push('/claims');
      } else {
        showError(claim.message || 'Failed to submit claim. Please try again.');
      }
    } catch (error: unknown) {
      console.error('Error creating claim:', error);
      
      // Check if the error is related to role change
      const errorObj = error as { response?: { data?: { message?: string } }; message?: string };
      const errorMessage = errorObj?.response?.data?.message || errorObj?.message || 'Failed to submit claim. Please try again.';
      
      if (errorMessage.includes('change your role') || errorMessage.includes('role to claim')) {
        // Show role change alert with action button
        showError(
          'You need to change your role to claim donations. Please go to your profile and update your role to "Recipient" or "Both" to claim donations.',
          {
            action: {
              label: 'Go to Profile',
              onClick: () => router.push('/profile')
            }
          }
        );
      } else {
        showError(errorMessage);
      }
    } finally {
      setIsClaiming(false);
    }
  };

  const expiryStatus = getExpiryStatus();
  const isOwner = user?.id === donation?.donorId;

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
          <Package className="h-12 w-12 mx-auto text-muted-foreground" />
          <h2 className="text-xl font-semibold mt-4">Donation Not Found</h2>
          <p className="text-muted-foreground mt-2">The donation you&apos;re looking for doesn&apos;t exist.</p>
          <Button onClick={() => router.push('/donations')} className="mt-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Donations
          </Button>
        </div>
      </div>
    );
  }

  return (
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
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{donation.title}</h1>
            <p className="text-muted-foreground mt-2">{donation.description}</p>
          </div>
          <StatusBadge 
            status={donation.status.toLowerCase()} 
            pulse={donation.status === 'ACTIVE'}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Food Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Category</label>
                  <p className="font-medium">{donation.category.replace(/_/g, ' ')}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Quantity</label>
                  <p className="font-medium">{donation.quantity} {donation.unit}</p>
                </div>
              </div>
              
              {donation.expiryDate && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Expiry Date</label>
                  <p className={cn("font-medium", expiryStatus?.color)}>
                    {format(new Date(donation.expiryDate), 'PPP p')}
                    {expiryStatus && (
                      <span className="ml-2">({expiryStatus.message})</span>
                    )}
                  </p>
                </div>
              )}

              {donation.allergens && donation.allergens.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Allergens</label>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {donation.allergens.map((allergen, index) => (
                      <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-700 border border-yellow-200">
                        ⚠️ {allergen}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {!donation.isFree && donation.price && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Price</label>
                  <p className="font-medium text-lg">{donation.currency} {donation.price}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pickup Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Pickup Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Location</label>
                <p className="font-medium">{getLocation()}</p>
              </div>

              {donation.pickupInstructions && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Instructions</label>
                  <p className="font-medium">{donation.pickupInstructions}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Available From</label>
                  <p className="font-medium">{format(new Date(donation.availableFrom), 'PPP p')}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Available Until</label>
                  <p className="font-medium">{format(new Date(donation.availableUntil), 'PPP p')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Donor Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Donor Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-lg font-semibold text-primary">
                    {getDonorName().charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="font-medium">{getDonorName()}</p>
                  <p className="text-sm text-muted-foreground">
                    Posted {format(new Date(donation.createdAt), 'PPP')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {!isOwner && donation.status === 'ACTIVE' && expiryStatus?.status !== 'expired' && (
            <Card>
              <CardHeader>
                <CardTitle>Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <ActionButton
                  onClick={handleClaim}
                  className="w-full"
                  size="lg"
                  disabled={isClaiming}
                >
                  {isClaiming ? 'Submitting Claim...' : 'Claim This Donation'}
                </ActionButton>
              </CardContent>
            </Card>
          )}

          {isOwner && (
            <Card>
              <CardHeader>
                <CardTitle>Manage Donation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  onClick={() => router.push(`/donations/${donation.id}/edit`)}
                  className="w-full"
                  variant="outline"
                >
                  Edit Donation
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  You can edit or delete this donation since you created it.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Views</span>
                <span className="font-medium">{donation.viewCount || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Claims</span>
                <span className="font-medium">{donation.claimCount || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Urgency</span>
                <span className={cn(
                  "font-medium text-xs px-2 py-1 rounded",
                  donation.urgency === 'HIGH' && "bg-red-100 text-red-700",
                  donation.urgency === 'MEDIUM' && "bg-yellow-100 text-yellow-700",
                  donation.urgency === 'LOW' && "bg-green-100 text-green-700"
                )}>
                  {donation.urgency}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
