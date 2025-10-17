'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { RootState } from '../../../redux/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, MapPin, ArrowLeft, Users, Edit, Trash2, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, isValid, parseISO } from 'date-fns';
import { Donation } from '@/types/donations';
import donationsService from '../../../services/donationsService';
import claimsService from '../../../services/claimsService';
import { useToast } from '@/hooks/useToast';
import ActionButton from '@/components/common/ActionButton';
import StatusBadge from '@/components/common/StatusBadge';
import { ProtectedRoute } from '../../../components/auth/ProtectedRoute';

// Helper function to safely parse dates
const safeParseDate = (dateString: string | undefined): Date | null => {
  if (!dateString) return null;
  
  try {
    // Try parsing with parseISO first (handles ISO strings)
    const parsed = parseISO(dateString);
    if (isValid(parsed)) {
      return parsed;
    }
    
    // Fallback to regular Date constructor
    const fallback = new Date(dateString);
    if (isValid(fallback)) {
      return fallback;
    }
    
    return null;
  } catch (error) {
    console.warn('Failed to parse date:', dateString, error);
    return null;
  }
};

// Helper function to safely format dates
const safeFormatDate = (dateString: string | undefined, formatString: string = 'PPP p'): string => {
  const date = safeParseDate(dateString);
  if (!date) return 'Date not available';
  
  try {
    return format(date, formatString);
  } catch (error) {
    console.warn('Failed to format date:', dateString, error);
    return 'Invalid date';
  }
};

export default function DonationDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const donationId = params.id as string;
  const { user } = useSelector((state: RootState) => state.auth);
  const { success, error: showError } = useToast();

  const [donation, setDonation] = useState<Donation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isClaiming, setIsClaiming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [claimNotes, setClaimNotes] = useState('');
  const [requestedQuantity, setRequestedQuantity] = useState<number>(1);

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
  }, [donationId]); // eslint-disable-line react-hooks/exhaustive-deps

  const getExpiryStatus = () => {
    if (!donation?.expiryDate) return null;
    
    const expiryDate = safeParseDate(donation.expiryDate);
    if (!expiryDate) return null;
    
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
    // Check if this is the current user's donation
    const isOwner = user?.id && (donation?.donorId === user.id || donation?.donor?.id === user.id);
    
    if (isOwner) {
      return 'Donated by you';
    }
    
    if (!donation?.donor) return 'Anonymous Donor';
    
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

    // Validation
    if (!claimNotes.trim()) {
      showError('Please enter notes for your claim');
      return;
    }

    if (requestedQuantity <= 0 || requestedQuantity > donation.quantity) {
      showError(`Please enter a valid quantity between 1 and ${donation.quantity}`);
      return;
    }

    try {
      setIsClaiming(true);
      
      const claim = await claimsService.createClaim({
        donationId: donation.id,
        requestedQuantity: requestedQuantity,
        notes: claimNotes.trim(),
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
    } catch (error: unknown) {
      console.error('Error creating claim:', error);
      
      // Check if the error is related to role change
      const errorObj = error as { response?: { data?: { message?: string } }; message?: string };
      const errorMessage = errorObj?.response?.data?.message || errorObj?.message || 'Failed to submit claim. Please try again.';
      
      if (errorMessage.includes('change your role') || errorMessage.includes('role to claim')) {
        // Show role change alert with action button
        showError(
          'You need to change your role to claim donations. Please go to your profile and update your role to "Recipient" or "Both" to claim donations.'
        );
      } else {
        showError(errorMessage);
      }
    } finally {
      setIsClaiming(false);
    }
  };

  const handleDelete = async () => {
    if (!donation?.id) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete this donation? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await donationsService.deleteDonation(donation.id);
      success('Donation deleted successfully!');
      router.push('/donations');
    } catch (error: unknown) {
      console.error('Error deleting donation:', error);
      const errorObj = error as { response?: { data?: { message?: string } }; message?: string };
      const errorMessage = errorObj?.response?.data?.message || errorObj?.message || 'Failed to delete donation. Please try again.';
      showError(errorMessage);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEdit = () => {
    if (!donation?.id) return;
    
    // Pass donation data as URL params for better performance
    const donationData = encodeURIComponent(JSON.stringify(donation));
    router.push(`/donations/${donation.id}/edit?donationData=${donationData}`);
  };

  const expiryStatus = getExpiryStatus();
  const isOwner = user?.id === donation?.donorId || user?.id === donation?.donor?.id;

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
    <ProtectedRoute>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8 max-w-6xl">
          {/* Header */}
          <div className="mb-8">
            <Button
              variant="ghost"
              onClick={() => router.push('/donations')}
              className="mb-4 hover:bg-muted"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Donations
            </Button>
            
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div className="flex-1">
                <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">{donation.title}</h1>
                <p className="text-lg text-muted-foreground leading-relaxed">{donation.description}</p>
              </div>
              <div className="flex-shrink-0">
                <StatusBadge 
                  status={donation.status.toLowerCase()} 
                  pulse={donation.status === 'ACTIVE'}
                />
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Details */}
        <div className="xl:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card className="shadow-sm border-0 bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-xl text-foreground">
                <Package className="h-5 w-5 text-primary" />
                Food Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-muted p-4 rounded-lg">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Category</label>
                  <p className="font-semibold text-foreground mt-1">{donation.category.replace(/_/g, ' ')}</p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Quantity</label>
                  <p className="font-semibold text-foreground mt-1">{donation.quantity} {donation.unit}</p>
                </div>
              </div>
              
              {donation.expiryDate && (
                <div className="bg-muted p-4 rounded-lg">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Expiry Date</label>
                  <p className={cn("font-semibold text-lg mt-1", expiryStatus?.color)}>
                    {safeFormatDate(donation.expiryDate, 'PPP p')}
                    {expiryStatus && (
                      <span className="ml-2 text-sm font-normal">({expiryStatus.message})</span>
                    )}
                  </p>
                </div>
              )}

              {donation.allergens && donation.allergens.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3 block">Allergens</label>
                  <div className="flex flex-wrap gap-2">
                    {donation.allergens.map((allergen, index) => (
                      <span key={index} className="inline-flex items-center px-3 py-2 rounded-full text-sm bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 border border-yellow-500/30 font-medium">
                        ⚠️ {allergen}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {!donation.isFree && donation.price && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Price</label>
                  <p className="font-medium text-lg text-foreground">{donation.currency} {donation.price}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pickup Information */}
          <Card className="shadow-sm border-0 bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-xl text-foreground">
                <MapPin className="h-5 w-5 text-primary" />
                Pickup Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted p-4 rounded-lg">
                <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Location</label>
                <p className="font-semibold text-foreground mt-1">{getLocation()}</p>
              </div>

              {donation.pickupInstructions && (
                <div className="bg-muted p-4 rounded-lg">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Instructions</label>
                  <p className="font-medium text-foreground mt-1">{donation.pickupInstructions}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-muted p-4 rounded-lg">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Available From</label>
                  <p className="font-semibold text-foreground mt-1">{safeFormatDate(donation.availableFrom, 'PPP p')}</p>
                </div>
                <div className="bg-muted p-4 rounded-lg">
                  <label className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Available Until</label>
                  <p className="font-semibold text-foreground mt-1">{safeFormatDate(donation.availableUntil, 'PPP p')}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Donor Information */}
          <Card className="shadow-sm border-0 bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-xl text-foreground">
                <Users className="h-5 w-5 text-primary" />
                Donor Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-16 h-16 rounded-full flex items-center justify-center shadow-lg",
                  isOwner 
                    ? "bg-gradient-to-br from-green-400 to-green-600 border-4 border-green-300" 
                    : "bg-gradient-to-br from-primary/80 to-primary"
                )}>
                  <span className="text-xl font-bold text-white">
                    {isOwner ? "✓" : getDonorName().charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className={cn(
                    "font-semibold text-lg",
                    isOwner ? "text-green-600 dark:text-green-400" : "text-foreground"
                  )}>
                    {getDonorName()}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Posted {safeFormatDate(donation.createdAt, 'PPP')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions for Non-Owners */}
          {!isOwner && donation.status === 'ACTIVE' && expiryStatus?.status !== 'expired' && (
            <Card className="shadow-sm border-0 bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl text-foreground">
                  <Heart className="h-5 w-5 text-red-500" />
                  Claim This Donation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Quantity Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Requested Quantity
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max={donation.quantity}
                      value={requestedQuantity}
                      onChange={(e) => setRequestedQuantity(parseInt(e.target.value) || 1)}
                      className="flex-1 px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
                      placeholder="Enter quantity"
                    />
                    <span className="text-sm text-muted-foreground whitespace-nowrap">
                      of {donation.quantity} {donation.unit}
                    </span>
                  </div>
                </div>

                {/* Notes Input */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">
                    Notes for Donor <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={claimNotes}
                    onChange={(e) => setClaimNotes(e.target.value)}
                    className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none bg-background text-foreground"
                    rows={3}
                    placeholder="Tell the donor why you need this donation and any special requirements..."
                    maxLength={500}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground mt-1">
                    <span>Required field</span>
                    <span>{claimNotes.length}/500</span>
                  </div>
                </div>

                <ActionButton
                  onClick={handleClaim}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-6 rounded-lg transition-colors"
                  size="lg"
                  disabled={isClaiming || !claimNotes.trim()}
                >
                  {isClaiming ? 'Submitting Claim...' : 'Claim This Donation'}
                </ActionButton>
                <p className="text-sm text-muted-foreground text-center">
                  The donor will be notified and can accept or reject your claim.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Actions for Owners */}
          {isOwner && (
            <Card className="shadow-sm border-0 bg-card">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl text-foreground">
                  <Edit className="h-5 w-5 text-primary" />
                  Manage Donation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={handleEdit}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-3 px-6 rounded-lg transition-colors"
                  disabled={isDeleting}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Donation
                </Button>
                <Button
                  onClick={handleDelete}
                  className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground font-semibold py-3 px-6 rounded-lg transition-colors"
                  disabled={isDeleting}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {isDeleting ? 'Deleting...' : 'Delete Donation'}
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  You can edit or delete this donation since you created it.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Stats */}
          <Card className="shadow-sm border-0 bg-card">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl text-foreground">Statistics</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm font-medium text-muted-foreground">Views</span>
                <span className="font-bold text-lg text-foreground">{donation.viewCount || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm font-medium text-muted-foreground">Claims</span>
                <span className="font-bold text-lg text-foreground">{donation.claimCount || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <span className="text-sm font-medium text-muted-foreground">Urgency</span>
                <span className={cn(
                  "font-bold text-sm px-3 py-1 rounded-full",
                  donation.urgency === 'HIGH' && "bg-red-500/20 text-red-600 dark:text-red-400",
                  donation.urgency === 'MEDIUM' && "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400",
                  donation.urgency === 'LOW' && "bg-green-500/20 text-green-600 dark:text-green-400"
                )}>
                  {donation.urgency}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
