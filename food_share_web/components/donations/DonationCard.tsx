'use client';

import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, Users, Star, AlertCircle } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import ActionButton from '../common/ActionButton';
import { cn } from '../../lib/utils';
import { Donation } from '../../types/donations';

interface DonationCardProps {
  donation: Donation;
  onClaim?: (donationId: string) => void;
  onCardClick?: (donationId: string) => void;
  showActions?: boolean;
  isOwner?: boolean;
  viewMode?: 'grid' | 'list';
  className?: string;
}

const DonationCard = ({
  donation,
  onClaim,
  onCardClick,
  showActions = true,
  isOwner = false,
  viewMode = 'grid',
  className,
}: DonationCardProps) => {
  
  const getExpiryStatus = () => {
    if (!donation.expiryDate) return null;
    
    const expiryDate = new Date(donation.expiryDate);
    const now = new Date();
    const timeDiff = expiryDate.getTime() - now.getTime();
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    
    if (daysDiff < 0) {
      return { status: 'expired', message: 'Expired', color: 'bg-red-100 text-red-700 border-red-200' };
    } else if (daysDiff <= 1) {
      return { status: 'expiring', message: 'Expires soon!', color: 'bg-orange-100 text-orange-700 border-orange-200' };
    } else if (daysDiff <= 3) {
      return { status: 'warning', message: 'Expires in 3 days', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' };
    }
    return null;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: new Date(dateString).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Get donor name properly
  const getDonorName = (): string => {
    const donor = donation.donor;
    if (!donor) return 'Unknown Donor';
    
    if (donor.profile?.displayName) {
      return donor.profile.displayName;
    }
    
    if (donor.profile?.firstName || donor.profile?.lastName) {
      const firstName = donor.profile.firstName || '';
      const lastName = donor.profile.lastName || '';
      const fullName = `${firstName} ${lastName}`.trim();
      if (fullName) return fullName;
    }
    
    if (donor.profile?.organizationName) {
      return donor.profile.organizationName;
    }
    
    // Check for email as fallback
    if (donor.email) {
      return donor.email.split('@')[0]; // Use part before @
    }
    
    // Check for username
    if (donor.username) {
      return donor.username;
    }
    
    return 'Anonymous Donor';
  };

  // Get location properly
  const getLocation = (): string => {
    const address = donation.address;
    if (!address) return 'Location not available';
    
    const parts = [];
    // Check multiple possible field names
    if (address.street || address.addressLine1) parts.push(address.street || address.addressLine1);
    if (address.city) parts.push(address.city);
    if (address.state || address.province) parts.push(address.state || address.province);
    if (address.country) parts.push(address.country);
    
    if (parts.length > 0) {
      return parts.join(', ');
    }
    
    // If still no location, check if we have any address data
    if (address.addressLine2 || address.postalCode) {
      const additionalParts = [address.addressLine2, address.postalCode].filter(Boolean);
      return additionalParts.join(', ');
    }
    
    return 'Location not specified';
  };

  const expiryStatus = getExpiryStatus();
  const isExpired = expiryStatus?.status === 'expired';

  const handleCardClick = () => {
    if (onCardClick) {
      onCardClick(donation.id);
    }
  };

  const handleClaimClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onClaim) {
      onClaim(donation.id);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className={className}
    >
      <Card
        hover
        clickable={true}
        onClick={handleCardClick}
        className={cn(
          'transition-all duration-200 cursor-pointer',
          viewMode === 'grid' ? 'h-fit min-h-[160px]' : 'h-fit', // Flexible height
          isExpired && 'opacity-75',
          expiryStatus && 'ring-1',
          expiryStatus?.status === 'expired' && 'ring-red-200',
          expiryStatus?.status === 'expiring' && 'ring-orange-200',
          expiryStatus?.status === 'warning' && 'ring-yellow-200',
          viewMode === 'list' && 'max-w-none'
        )}
      >
        <div className={cn(
          'p-4',
          viewMode === 'list' && 'p-3'
        )}>
          
          {viewMode === 'grid' ? (
            /* Grid Layout */
            <div className="h-full flex flex-col">
              {/* Top Section */}
              <div className="space-y-2 flex-1">
                {/* Header Row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                                          <h3 className="font-bold text-foreground truncate leading-tight text-lg">
                      {donation.title}
                    </h3>
                    
                    {/* Small Expiry Warning */}
                    {expiryStatus && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={cn(
                          'flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border flex-shrink-0',
                          expiryStatus.color
                        )}
                      >
                        {expiryStatus.status === 'expired' ? (
                          <AlertCircle className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        <span className="whitespace-nowrap">{expiryStatus.message}</span>
                      </motion.div>
                    )}
                  </div>
                  
                  <p className="text-muted-foreground line-clamp-2 leading-relaxed mt-2 text-sm">
                    {donation.description}
                  </p>
                  </div>
                  
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <StatusBadge 
                      status={donation.status.toLowerCase()} 
                      pulse={donation.status === 'ACTIVE' && !isExpired}
                    />
                    <div className="text-right text-xs">
                      <div className="font-semibold text-foreground">
                        {donation.quantity} {donation.unit}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {donation.category.replace(/_/g, ' ').toLowerCase()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div className="grid gap-2 grid-cols-1">
                  {/* Location */}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span className="truncate">{getLocation()}</span>
                  </div>

                  {/* Expiry Date */}
                  {donation.expiryDate && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4 flex-shrink-0" />
                      <span className="truncate">Expires: {formatDate(donation.expiryDate)}</span>
                    </div>
                  )}

                  {/* Price */}
                  {!donation.isFree && donation.price && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="h-4 w-4 flex-shrink-0">💰</span>
                      <span>{donation.currency} {donation.price}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-border mt-auto">
                {/* Donor Info */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0 w-7 h-7">
                    <span className="font-bold text-primary text-sm">
                      {getDonorName().charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground truncate text-sm">
                      {getDonorName()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Posted {formatDate(donation.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Claim Count & Action */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {donation.claimCount !== undefined && donation.claimCount > 0 && (
                    <div className="flex items-center gap-1 text-muted-foreground">
                      <Users className="h-3 w-3" />
                      <span className="text-xs font-medium">{donation.claimCount}</span>
                    </div>
                  )}
                  
                  {/* Action Button */}
                  {showActions && !isOwner && donation.status === 'ACTIVE' && !isExpired && (
                    <ActionButton
                      onClick={handleClaimClick}
                      size="sm"
                      className="flex items-center gap-1 text-xs px-2 py-1 h-6"
                    >
                      Claim
                    </ActionButton>
                  )}
                  
                  {isOwner && (
                    <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                      Click to edit
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* List Layout */
            <div className="flex items-center gap-4">
              {/* Main Content */}
              <div className="flex-1 min-w-0 flex items-center gap-4">
                {/* Title and Status */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-foreground truncate text-base">
                      {donation.title}
                    </h3>
                    
                    {/* Small Expiry Warning */}
                    {expiryStatus && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={cn(
                          'flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border flex-shrink-0',
                          expiryStatus.color
                        )}
                      >
                        {expiryStatus.status === 'expired' ? (
                          <AlertCircle className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        <span className="whitespace-nowrap">{expiryStatus.message}</span>
                      </motion.div>
                    )}
                  </div>
                  
                  <p className="text-muted-foreground line-clamp-1 text-sm mt-2">
                    {donation.description}
                  </p>
                  
                  {/* Quick Info */}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {getLocation()}
                    </span>
                    {donation.expiryDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Expires: {formatDate(donation.expiryDate)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Quantity and Category */}
                <div className="text-right flex-shrink-0">
                  <div className="font-semibold text-foreground text-sm">
                    {donation.quantity} {donation.unit}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {donation.category.replace(/_/g, ' ').toLowerCase()}
                  </div>
                </div>

                {/* Status Badge */}
                <StatusBadge 
                  status={donation.status.toLowerCase()} 
                  pulse={donation.status === 'ACTIVE' && !isExpired}
                />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {donation.claimCount !== undefined && donation.claimCount > 0 && (
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Users className="h-3 w-3" />
                    <span className="text-xs font-medium">{donation.claimCount}</span>
                  </div>
                )}
                
                {/* Action Button */}
                {showActions && !isOwner && donation.status === 'ACTIVE' && !isExpired && (
                  <ActionButton
                    onClick={handleClaimClick}
                    size="sm"
                    className="flex items-center gap-1 text-xs px-2 py-1 h-5"
                  >
                    Claim
                  </ActionButton>
                )}
                
                {isOwner && (
                  <div className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                    Click to edit
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export default DonationCard;
