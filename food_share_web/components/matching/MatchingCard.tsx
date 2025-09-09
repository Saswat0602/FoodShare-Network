'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Heart, MapPin, Clock, Package, Star, Eye } from 'lucide-react';
import { Donation } from '@/types/donations';
import { mapUrgencyLevel, mapCategory } from '@/lib/statusMappers';
import { formatDistanceToNow } from 'date-fns';

interface MatchingCardProps {
  donation: Donation & {
    relevanceScore?: number;
    matchQuality?: 'excellent' | 'good' | 'fair' | 'poor';
    distance?: number;
  };
  onLike?: (donationId: string) => void;
  onSave?: (donationId: string) => void;
  onView?: (donationId: string) => void;
  onClaim?: (donationId: string) => void;
  isLiked?: boolean;
  isSaved?: boolean;
  showActions?: boolean;
}

export const MatchingCard: React.FC<MatchingCardProps> = ({
  donation,
  onLike,
  onSave,
  onView,
  onClaim,
  isLiked = false,
  isSaved = false,
  showActions = true,
}) => {
  const urgencyInfo = mapUrgencyLevel(donation.urgency);
  const categoryInfo = mapCategory(donation.category);

  const getMatchQualityColor = (quality?: string) => {
    switch (quality) {
      case 'excellent': return 'bg-green-100 text-green-800 border-green-200';
      case 'good': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'fair': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'poor': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <Card className="w-full hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg font-semibold line-clamp-2">
              {donation.title}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge variant="outline" className={categoryInfo.color}>
                {categoryInfo.label}
              </Badge>
              <Badge variant="outline" className={urgencyInfo.color}>
                {urgencyInfo.label}
              </Badge>
              {donation.matchQuality && (
                <Badge variant="outline" className={getMatchQualityColor(donation.matchQuality)}>
                  {donation.matchQuality} match
                </Badge>
              )}
            </div>
          </div>
          {donation.relevanceScore && (
            <div className="text-right">
              <div className="text-sm font-medium text-gray-600">
                {Math.round(donation.relevanceScore)}% match
              </div>
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Description */}
        <p className="text-gray-600 text-sm line-clamp-2">
          {donation.description}
        </p>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center gap-2">
            <Package className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">
              {donation.quantity} {donation.unit}
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-gray-500" />
            <span className="text-gray-600">
              {donation.publishedAt ? formatDistanceToNow(new Date(donation.publishedAt), { addSuffix: true }) : 'Unknown'}
            </span>
          </div>

          {donation.distance && (
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="text-gray-600">
                {donation.distance.toFixed(1)} km away
              </span>
            </div>
          )}

          {donation.donor && (
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-gray-500" />
              <span className="text-gray-600">
                Donor: {donation.donor.profile?.displayName || 'Unknown'}
              </span>
            </div>
          )}
        </div>

        {/* Donor Info */}
        {donation.donor && (
          <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
            <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-primary">
                {donation.donor.profile?.firstName?.charAt(0) || 'D'}
              </span>
            </div>
            <div className="flex-1">
              <div className="text-sm font-medium">
                {donation.donor.profile?.firstName} {donation.donor.profile?.lastName}
              </div>
              <div className="text-xs text-gray-500">
                {donation.donor.profile?.organizationName || 'Individual'}
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex items-center gap-2 pt-2 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView?.(donation.id)}
              className="flex-1"
            >
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </Button>
            
            <Button
              variant={isLiked ? "default" : "outline"}
              size="sm"
              onClick={() => onLike?.(donation.id)}
              className="px-3"
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
            </Button>
            
            <Button
              variant={isSaved ? "default" : "outline"}
              size="sm"
              onClick={() => onSave?.(donation.id)}
              className="px-3"
            >
              Save
            </Button>
            
            {onClaim && (
              <Button
                size="sm"
                onClick={() => onClaim(donation.id)}
                className="flex-1"
              >
                Claim
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
