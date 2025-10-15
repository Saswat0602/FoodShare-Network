"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useDispatch, useSelector } from "react-redux"
import { 
  ArrowLeft,
  MapPin, 
  Clock, 
  Package,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  User,
  Mail,
  Phone,
  Calendar,
  MessageSquare,
  Truck,
  Home,
  Check,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
// import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { RootState } from "@/redux/store"
import { AppDispatch } from "@/redux/store"
import { fetchClaimById, approveClaim, rejectClaim } from "@/redux/slices/claimsSlice"
import { useToast } from "@/hooks/useToast"
import { DonationImage } from "@/components/ui/SmartImage"
// import type { Claim } from "@/types/claims"

export default function ClaimManagementPage() {
  const params = useParams()
  const router = useRouter()
  const dispatch = useDispatch<AppDispatch>()
  const { selectedClaim, isLoading, error } = useSelector((state: RootState) => state.claims)
  const { showToast } = useToast()
  
  const claimId = params.id as string
  const [isProcessing, setIsProcessing] = useState(false)
  const [showAcceptDialog, setShowAcceptDialog] = useState(false)
  const [showRejectDialog, setShowRejectDialog] = useState(false)
  const [scheduledPickupTime, setScheduledPickupTime] = useState('')
  const [notes, setNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')

  useEffect(() => {
    if (claimId) {
      dispatch(fetchClaimById(claimId))
    }
  }, [dispatch, claimId])

  useEffect(() => {
    if (error) {
      showToast({ message: error, type: 'destructive' })
    }
  }, [error, showToast])

  const handleAcceptClaim = async () => {
    if (!scheduledPickupTime) {
      showToast({ message: 'Please select a pickup time', type: 'destructive' })
      return
    }

    setIsProcessing(true)
    try {
      await dispatch(approveClaim(claimId)).unwrap()
      showToast({ message: 'Claim approved successfully!', type: 'success' })
      setShowAcceptDialog(false)
      router.push('/claims')
    } catch {
      showToast({ message: 'Failed to approve claim', type: 'destructive' })
    } finally {
      setIsProcessing(false)
    }
  }

  const handleRejectClaim = async () => {
    if (!rejectionReason.trim()) {
      showToast({ message: 'Please provide a reason for rejection', type: 'destructive' })
      return
    }

    setIsProcessing(true)
    try {
      await dispatch(rejectClaim({ claimId, reason: rejectionReason })).unwrap()
      showToast({ message: 'Claim rejected successfully', type: 'success' })
      setShowRejectDialog(false)
      router.push('/claims')
    } catch {
      showToast({ message: 'Failed to reject claim', type: 'destructive' })
    } finally {
      setIsProcessing(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'CONFIRMED':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'SCHEDULED':
        return <Calendar className="w-5 h-5 text-blue-500" />;
      case 'IN_TRANSIT':
        return <Truck className="w-5 h-5 text-purple-500" />;
      case 'DELIVERED':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'COMPLETED':
        return <CheckCircle className="w-5 h-5 text-blue-600" />;
      case 'CANCELLED':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'EXPIRED':
        return <AlertCircle className="w-5 h-5 text-orange-500" />;
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'CONFIRMED':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'SCHEDULED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'IN_TRANSIT':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'DELIVERED':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'COMPLETED':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'EXPIRED':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric',
        month: 'long', 
        day: 'numeric' 
      }),
      time: date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      }),
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </div>
    )
  }

  if (!selectedClaim) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Claim not found</h2>
          <p className="text-muted-foreground mb-4">The claim you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Manage Claim</h1>
            <p className="text-muted-foreground">Review and respond to this claim request</p>
          </div>
        </div>
        <Button 
          onClick={() => router.push(`/claims/${claimId}`)}
          className="flex items-center gap-2"
        >
          <Package className="w-4 h-4" />
          View Details
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Claim Status */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Claim Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className={`px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 ${getStatusColor(selectedClaim.status)}`}>
                  {getStatusIcon(selectedClaim.status)}
                  {selectedClaim.status.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                </div>
                <div className="text-sm text-muted-foreground">
                  Created {formatDateTime(selectedClaim.createdAt).date}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Donation Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Your Donation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <div className="w-24 h-24 flex-shrink-0">
                  {selectedClaim.donation?.images && selectedClaim.donation.images.length > 0 ? (
                    <DonationImage 
                      src={selectedClaim.donation.images[0].imageUrl} 
                      alt={selectedClaim.donation.title || 'Donation'}
                      className="w-full h-full rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-muted rounded-lg flex items-center justify-center">
                      <Package className="w-8 h-8 text-muted-foreground" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">{selectedClaim.donation.title}</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {selectedClaim.requestedQuantity || selectedClaim.confirmedQuantity || 0} items requested
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{selectedClaim.donation.address?.city || 'Location not specified'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Claim Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Claim Request Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedClaim.notes && (
                <div>
                  <h4 className="font-medium mb-2">Claimant&apos;s Notes</h4>
                  <p className="text-muted-foreground bg-muted p-3 rounded-md">
                    {selectedClaim.notes}
                  </p>
                </div>
              )}
              
              {selectedClaim.preferredPickupTime && (
                <div>
                  <h4 className="font-medium mb-2">Preferred Pickup Time</h4>
                  <p className="text-muted-foreground">
                    {formatDateTime(selectedClaim.preferredPickupTime).date} at {formatDateTime(selectedClaim.preferredPickupTime).time}
                  </p>
                </div>
              )}

              {selectedClaim.requirements && (
                <div>
                  <h4 className="font-medium mb-2">Special Requirements</h4>
                  <p className="text-muted-foreground bg-muted p-3 rounded-md">
                    {selectedClaim.requirements}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Claimant Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Claimant Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{selectedClaim.claimant.profile.displayName || 'Unknown'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">{selectedClaim.claimant.email}</span>
                </div>
                {selectedClaim.claimant.profile.phoneNumber && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">{selectedClaim.claimant.profile.phoneNumber}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Pickup Location
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-start gap-2">
                  <Home className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <div className="text-sm">
                    <div className="font-medium">{selectedClaim.donation.address?.street}</div>
                    <div className="text-muted-foreground">
                      {selectedClaim.donation.address?.city}, {selectedClaim.donation.address?.state} {selectedClaim.donation.address?.postalCode}
                    </div>
                    <div className="text-muted-foreground">{selectedClaim.donation.address?.country}</div>
                  </div>
                </div>
                {selectedClaim.donation.address?.landmark && (
                  <div className="text-sm text-muted-foreground">
                    <strong>Landmark:</strong> {selectedClaim.donation.address.landmark}
                  </div>
                )}
                {selectedClaim.donation.address?.instructions && (
                  <div className="text-sm text-muted-foreground">
                    <strong>Instructions:</strong> {selectedClaim.donation.address.instructions}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          {selectedClaim.status === 'PENDING' && (
            <Card>
              <CardHeader>
                <CardTitle>Manage Claim</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Dialog open={showAcceptDialog} onOpenChange={setShowAcceptDialog}>
                  <DialogTrigger asChild>
                    <Button className="w-full" variant="default">
                      <Check className="w-4 h-4 mr-2" />
                      Accept Claim
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Accept Claim</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="pickup-time">Scheduled Pickup Time</Label>
                        <Input
                          id="pickup-time"
                          type="datetime-local"
                          value={scheduledPickupTime}
                          onChange={(e) => setScheduledPickupTime(e.target.value)}
                          min={new Date().toISOString().slice(0, 16)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="notes">Notes (Optional)</Label>
                        <Textarea
                          id="notes"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Add any additional notes for the claimant..."
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={handleAcceptClaim} 
                          disabled={isProcessing}
                          className="flex-1"
                        >
                          {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                          Accept Claim
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setShowAcceptDialog(false)}
                          disabled={isProcessing}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>

                <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
                  <DialogTrigger asChild>
                    <Button className="w-full" variant="destructive">
                      <X className="w-4 h-4 mr-2" />
                      Reject Claim
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Reject Claim</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="rejection-reason">Reason for Rejection</Label>
                        <Textarea
                          id="rejection-reason"
                          value={rejectionReason}
                          onChange={(e) => setRejectionReason(e.target.value)}
                          placeholder="Please provide a reason for rejecting this claim..."
                          required
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={handleRejectClaim} 
                          disabled={isProcessing || !rejectionReason.trim()}
                          variant="destructive"
                          className="flex-1"
                        >
                          {isProcessing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <X className="w-4 h-4 mr-2" />}
                          Reject Claim
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setShowRejectDialog(false)}
                          disabled={isProcessing}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          )}

          {/* Contact Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Claimant</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button className="w-full" variant="outline">
                <MessageSquare className="w-4 h-4 mr-2" />
                Send Message
              </Button>
              {selectedClaim.claimant.profile.phoneNumber && (
                <Button className="w-full" variant="outline">
                  <Phone className="w-4 h-4 mr-2" />
                  Call
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
