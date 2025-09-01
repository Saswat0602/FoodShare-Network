'use client';

import { motion } from 'framer-motion';
import { Calendar, MapPin, Clock, Users, Star } from 'lucide-react';
import Card from '../common/Card';
import StatusBadge from '../common/StatusBadge';
import ActionButton from '../common/ActionButton';
import { cn } from '../../lib/utils';

interface DonationCardProps {
  donation: {
    id: string;
    title: string;
    description: string;
    category: string;
    quantity: number;
    unit: string;
    expiryDate: string;
    pickupAddress: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
      latitude: number;
      longitude: number;
    };
    status: string;
    donor: {
      fullName?: string;
      rating?: number;
    };
    createdAt: string;
    photos?: string[];
    allergens?: string[];
    specialInstructions?: string;
    claimsCount?: number;
  };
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
                status={donation.status} 
                pulse={donation.status === 'active'}
              />
            </div>
          </div>

          {/* Food Details */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <span className="font-medium">{donation.quantity}</span>
              <span>{donation.unit}</span>
            </div>
            <div className="h-1 w-1 bg-muted-foreground rounded-full" />
            <span className="capitalize">{donation.category}</span>
          </div>

          {/* Allergens */}
          {donation.allergens && donation.allergens.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {donation.allergens.slice(0, 3).map((allergen, index) => (
                <motion.span
                  key={allergen}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-700 border border-yellow-200"
                >
                  ⚠️ {allergen}
                </motion.span>
              ))}
              {donation.allergens.length > 3 && (
                <span className="text-xs text-muted-foreground">
                  +{donation.allergens.length - 3} more allergens
                </span>
              )}
            </div>
          )}

          {/* Expiry Warning */}
          {isExpiringSoon() && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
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
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4 flex-shrink-0" />
              <span>Expires: {formatDate(donation.expiryDate)}</span>
            </div>

            {/* Location */}
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{donation.pickupAddress.street}, {donation.pickupAddress.city}</span>
            </div>

            {/* Special Instructions */}
            {donation.specialInstructions && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Clock className="h-4 w-4 flex-shrink-0" />
                <span>Instructions: {donation.specialInstructions}</span>
              </div>
            )}
          </div>

          {/* Donor Info */}
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-md">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                <span className="text-xs font-semibold text-primary">
                  {(donation.donor.fullName || 'D').charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="text-sm font-medium">{donation.donor.fullName || 'Anonymous Donor'}</p>
                {donation.donor.rating && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-xs text-muted-foreground">
                      {donation.donor.rating.toFixed(1)}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            {donation.claimsCount !== undefined && (
              <div className="flex items-center gap-1 text-muted-foreground">
                <Users className="h-4 w-4" />
                <span className="text-sm">{donation.claimsCount}</span>
              </div>
            )}
          </div>

          {/* Actions */}
          {showActions && donation.status === 'available' && (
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
