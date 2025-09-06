'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ArrowLeft, Clock, User, Mail, Phone, Package, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Claim } from '@/types/claims';
import { ClaimAcceptanceData, ClaimRejectionData } from '@/types/claims';
import claimsService from '../../../services/claimsService';
import { useToast } from '@/hooks/useToast';

export default function ClaimManagementPage() {
  const router = useRouter();
  const { success, error: showError } = useToast();

  const [claims, setClaims] = useState<Claim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // const [selectedClaim, setSelectedClaim] = useState<Claim | null>(null);
  const [showAcceptDialog, setShowAcceptDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [acceptanceData, setAcceptanceData] = useState<ClaimAcceptanceData>({
    claimId: '',
    scheduledPickupTime: '',
    notes: '',
  });
  const [rejectionData, setRejectionData] = useState<ClaimRejectionData>({
    claimId: '',
    reason: '',
  });

  const loadClaims = useCallback(async () => {
    try {
      setIsLoading(true);
      const response = await claimsService.getUserClaims('donor');
      if (response.success) {
        setClaims(response.claims);
      }
    } catch (err) {
      console.error('Error loading claims:', err);
      showError('Failed to load claims');
    } finally {
      setIsLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadClaims();
  }, [loadClaims]);

  const handleAcceptClaim = async () => {
    if (!acceptanceData.scheduledPickupTime.trim()) {
      showError('Please provide a scheduled pickup time');
      return;
    }

    try {
      const response = await claimsService.confirmClaim(acceptanceData.claimId, acceptanceData);
      
      if (response.success) {
        success('Claim accepted successfully! The claimant has been notified.');
        setShowAcceptDialog(false);
        setAcceptanceData({ claimId: '', scheduledPickupTime: '', notes: '' });
        loadClaims();
      } else {
        showError(response.message || 'Failed to accept claim');
      }
    } catch (error) {
      console.error('Error accepting claim:', error);
      showError('Failed to accept claim. Please try again.');
    }
  };

  const handleRejectClaim = async () => {
    if (!rejectionData.reason.trim()) {
      showError('Please provide a reason for rejection');
      return;
    }

    try {
      const response = await claimsService.rejectClaim(rejectionData.claimId, rejectionData);
      
      if (response.success) {
        success('Claim rejected successfully! The claimant has been notified.');
        setShowRejectDialog(false);
        setRejectionData({ claimId: '', reason: '' });
        loadClaims();
      } else {
        showError(response.message || 'Failed to reject claim');
      }
    } catch (error) {
      console.error('Error rejecting claim:', error);
      showError('Failed to reject claim. Please try again.');
    }
  };

  const getClaimantName = (claim: Claim): string => {
    const { firstName, lastName, displayName, organizationName } = claim.claimant.profile;
    
    if (displayName) return displayName;
    if (organizationName) return organizationName;
    if (firstName && lastName) return `${firstName} ${lastName}`;
    if (firstName) return firstName;
    
    return 'Unknown';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800';
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETED':
        return 'bg-gray-100 text-gray-800';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading claims...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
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
          <h1 className="text-3xl font-bold">Claim Management</h1>
          <p className="text-muted-foreground">Manage claims for your donations</p>
        </div>
      </div>

      {claims.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Claims Found</h3>
            <p className="text-muted-foreground">No one has claimed your donations yet.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {claims.map((claim) => (
            <Card key={claim.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{claim.donation.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Claimed by: {getClaimantName(claim)}
                    </p>
                  </div>
                  <Badge className={cn('text-xs', getStatusColor(claim.status))}>
                    {claim.status}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Claim Details */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Requested Quantity:</span>
                    <span className="font-medium">{claim.requestedQuantity} {claim.donation.unit}</span>
                  </div>
                  
                  {claim.preferredPickupTime && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Preferred Time:</span>
                      <span className="font-medium">{claim.preferredPickupTime}</span>
                    </div>
                  )}
                  
                  {claim.requirements && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Requirements:</span>
                      <p className="font-medium mt-1">{claim.requirements}</p>
                    </div>
                  )}
                  
                  {claim.notes && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Notes:</span>
                      <p className="font-medium mt-1">{claim.notes}</p>
                    </div>
                  )}
                </div>

                {/* Claimant Contact Info */}
                <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Claimant Contact
                  </h4>
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{claim.claimant.email}</span>
                  </div>
                  {claim.claimant.profile.phoneNumber && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{claim.claimant.profile.phoneNumber}</span>
                    </div>
                  )}
                </div>

                {/* Scheduled Pickup Time */}
                {claim.status === 'CONFIRMED' && claim.scheduledPickupTime && (
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700">
                      <Clock className="w-4 h-4" />
                      <span className="font-medium">Pickup Scheduled</span>
                    </div>
                    <p className="text-sm text-green-600 mt-1">
                      {new Date(claim.scheduledPickupTime).toLocaleString()}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                {claim.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <Dialog open={showAcceptDialog} onOpenChange={setShowAcceptDialog}>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => {
                            setAcceptanceData({
                              claimId: claim.id,
                              scheduledPickupTime: '',
                              notes: '',
                            });
                          }}
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Accept
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Accept Claim</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="pickupTime">Scheduled Pickup Time *</Label>
                            <Input
                              id="pickupTime"
                              value={acceptanceData.scheduledPickupTime}
                              onChange={(e) => setAcceptanceData(prev => ({
                                ...prev,
                                scheduledPickupTime: e.target.value
                              }))}
                              placeholder="e.g., Tomorrow 2 PM, Weekend morning, etc."
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="notes">Additional Notes</Label>
                            <Textarea
                              id="notes"
                              value={acceptanceData.notes}
                              onChange={(e) => setAcceptanceData(prev => ({
                                ...prev,
                                notes: e.target.value
                              }))}
                              placeholder="Any additional information for the claimant..."
                              rows={3}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              onClick={() => setShowAcceptDialog(false)}
                              className="flex-1"
                            >
                              Cancel
                            </Button>
                            <Button
                              onClick={handleAcceptClaim}
                              className="flex-1"
                            >
                              Accept Claim
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                      <DialogTrigger asChild>
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                          onClick={() => {
                            setRejectionData({
                              claimId: claim.id,
                              reason: '',
                            });
                          }}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Reject Claim</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="reason">Reason for Rejection *</Label>
                            <Textarea
                              id="reason"
                              value={rejectionData.reason}
                              onChange={(e) => setRejectionData(prev => ({
                                ...prev,
                                reason: e.target.value
                              }))}
                              placeholder="Please provide a reason for rejecting this claim..."
                              rows={3}
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              onClick={() => setShowRejectDialog(false)}
                              className="flex-1"
                            >
                              Cancel
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={handleRejectClaim}
                              className="flex-1"
                            >
                              Reject Claim
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
