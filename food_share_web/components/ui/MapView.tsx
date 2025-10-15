'use client';

import { useState } from 'react';
import { MapPin, ExternalLink, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  type?: 'pickup' | 'delivery' | 'donation';
}

interface MapViewProps {
  locations: Location[];
  className?: string;
  title?: string;
  showActions?: boolean;
}

export const MapView = ({ 
  locations, 
  className, 
  title = "Delivery Locations",
  showActions = true 
}: MapViewProps) => {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  const getLocationCoordinates = (location: Location) => {
    if (location.latitude && location.longitude) {
      return `${location.latitude},${location.longitude}`;
    }
    // Fallback to address-based coordinates
    const address = `${location.address}, ${location.city}, ${location.state} ${location.zipCode}, ${location.country}`;
    return encodeURIComponent(address);
  };

  const openInGoogleMaps = (location: Location) => {
    const coordinates = getLocationCoordinates(location);
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${coordinates}`;
    window.open(googleMapsUrl, '_blank');
  };

  const getDirections = (location: Location) => {
    const coordinates = getLocationCoordinates(location);
    const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${coordinates}`;
    window.open(directionsUrl, '_blank');
  };

  const getLocationIcon = (type?: string) => {
    switch (type) {
      case 'pickup':
        return '🟢'; // Green circle for pickup
      case 'delivery':
        return '🔵'; // Blue circle for delivery
      case 'donation':
        return '🟠'; // Orange circle for donation
      default:
        return '📍'; // Default pin
    }
  };

  const getLocationColor = (type?: string) => {
    switch (type) {
      case 'pickup':
        return 'border-green-200 bg-green-50 hover:bg-green-100';
      case 'delivery':
        return 'border-blue-200 bg-blue-50 hover:bg-blue-100';
      case 'donation':
        return 'border-orange-200 bg-orange-50 hover:bg-orange-100';
      default:
        return 'border-gray-200 bg-gray-50 hover:bg-gray-100';
    }
  };

  if (locations.length === 0) {
    return (
      <Card className={cn("w-full", className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <MapPin className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No locations available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5" />
          {title} ({locations.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {locations.map((location) => (
            <div
              key={location.id}
              className={cn(
                "p-4 border rounded-lg transition-colors cursor-pointer",
                getLocationColor(location.type),
                selectedLocation?.id === location.id && "ring-2 ring-primary"
              )}
              onClick={() => setSelectedLocation(location)}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-2xl">{getLocationIcon(location.type)}</span>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">
                      {location.name}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {location.address}
                    </p>
                    <p className="text-sm text-gray-500">
                      {location.city}, {location.state} {location.zipCode}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      {location.type && (
                        <span className={cn(
                          "inline-block px-2 py-1 text-xs rounded-full",
                          location.type === 'pickup' && "bg-green-100 text-green-800",
                          location.type === 'delivery' && "bg-blue-100 text-blue-800",
                          location.type === 'donation' && "bg-orange-100 text-orange-800"
                        )}>
                          {location.type.charAt(0).toUpperCase() + location.type.slice(1)}
                        </span>
                      )}
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location.address}, ${location.city}, ${location.state} ${location.zipCode}, ${location.country}`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-800 text-xs underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        View on Google Maps
                      </a>
                    </div>
                  </div>
                </div>
                
                {showActions && (
                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openInGoogleMaps(location);
                      }}
                      className="h-8 px-2"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        getDirections(location);
                      }}
                      className="h-8 px-2"
                    >
                      <Navigation className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {selectedLocation && showActions && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <h5 className="font-medium text-gray-900 mb-2">
              Selected: {selectedLocation.name}
            </h5>
            <div className="flex gap-2">
              <Button
                onClick={() => openInGoogleMaps(selectedLocation)}
                className="flex-1"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open in Google Maps
              </Button>
              <Button
                variant="outline"
                onClick={() => getDirections(selectedLocation)}
                className="flex-1"
              >
                <Navigation className="w-4 h-4 mr-2" />
                Get Directions
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Specialized map components for different use cases
export const PickupMapView = ({ locations, className }: { locations: Location[]; className?: string }) => (
  <MapView
    locations={locations}
    className={className}
    title="Pickup Locations"
    showActions={true}
  />
);

export const DeliveryMapView = ({ locations, className }: { locations: Location[]; className?: string }) => (
  <MapView
    locations={locations}
    className={className}
    title="Delivery Locations"
    showActions={true}
  />
);

export const DonationMapView = ({ locations, className }: { locations: Location[]; className?: string }) => (
  <MapView
    locations={locations}
    className={className}
    title="Donation Locations"
    showActions={true}
  />
);
