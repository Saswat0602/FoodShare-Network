'use client';

import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, Users, Star } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import ActionButton from '../common/ActionButton';
import { cn } from '../../lib/utils';
import { Donation } from '../../types/donations';

interface DonationCardProps {
  donation: Donation;
  onClaim?: (donationId: string) => void;
  onViewDetails?: (donationId: string) => void;
  showActions?: boolean;
  className?: string;
}

const DonationCard = ({
  donation,
  onClaim,
  onViewDetails,
  showActions = true,
  className,
}: DonationCardProps) => {
  const isExpiringSoon = () => {
    if (!donation.expiryDate) return false;
    const expiryDate = new Date(donation.expiryDate);
    const now = new Date();
    const timeDiff = expiryDate.getTime() - now.getTime();
    const daysDiff = timeDiff / (1000 * 3600 * 24);
    return daysDiff <= 1;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Safely get donor name
  const getDonorName = (): string => {
    if (donation.donor?.profile?.displayName) {
      return donation.donor.profile.displayName;
    }
    if (donation.donor?.profile?.firstName && donation.donor?.profile?.lastName) {
      return `${donation.donor.profile.firstName} ${donation.donor.profile.lastName}`;
    }
    return 'Anonymous Donor';
  };

  // Safely get donor rating
  const getDonorRating = (): number | undefined => {
    // For now, return undefined as the backend doesn't seem to provide rating in this context
    return undefined;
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
        clickable={!!onViewDetails}
        onClick={() => onViewDetails?.(donation.id)}
        className={cn(
          'h-full transition-colors duration-200',
          isExpiringSoon() && 'border-orange-200 bg-orange-50/50'
        )}
      >
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-foreground truncate">
                {donation.title}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                {donation.description}
              </p>
            </div>
            <div className="ml-3 flex-shrink-0">
              <StatusBadge 
                status={donation.status.toLowerCase()} 
                pulse={donation.status === 'ACTIVE'}
              />
            </div>
          </div>

          {/* Category and Quantity */}
          <div className="flex items-center justify-between text-sm">
            <span className="px-2 py-1 bg-primary/10 text-primary rounded-md font-medium">
              {donation.category.replace(/_/g, ' ')}
            </span>
            <span className="text-muted-foreground">
              {donation.quantity} {donation.unit}
            </span>
          </div>

          {/* Expiry Warning */}
          {isExpiringSoon() && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 p-2 bg-orange-100 border border-orange-200 rounded-md"
            >
              <Clock className="h-4 w-4 text-orange-600" />
              <span className="text-sm text-orange-700 font-medium">
                Expires soon!
              </span>
            </motion.div>
          )}

          {/* Details Grid */}
          <div className="grid grid-cols-1 gap-3 text-sm">
            {/* Expiry Date */}
            {donation.expiryDate && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="h-4 w-4 flex-shrink-0" />
                <span>Expires: {formatDate(donation.expiryDate)}</span>
              </div>
            )}

            {/* Location */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">
                {donation.address?.street}, {donation.address?.city}
              </span>
            </div>

            {/* Pickup Instructions */}
            {donation.pickupInstructions && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4 flex-shrink-0" />
                <span>Instructions: {donation.pickupInstructions}</span>
              </div>
            )}
          </div>

          {/* Donor Info */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-primary">
                  {getDonorName().charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium">{getDonorName()}</p>
                {getDonorRating() && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs text-muted-foreground">
                      {getDonorRating()?.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            {donation.claimCount !== undefined && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span className="text-sm">{donation.claimCount}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          {showActions && donation.status === 'ACTIVE' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex gap-2 pt-2"
            >
              <ActionButton
                onClick={(e) => {
                  e.stopPropagation();
                  onClaim?.(donation.id);
                }}
                className="flex-1"
                size="sm"
              >
                Claim Food
              </ActionButton>
              <ActionButton
                onClick={(e) => {
                  e.stopPropagation();
                  onViewDetails?.(donation.id);
                }}
                variant="outline"
                size="sm"
              >
                Details
              </ActionButton>
            </motion.div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};

export default DonationCard;
