'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/loader';
import { PlaceholderImage } from './PlaceholderImage';

interface OptimizedImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  fallbackSrc?: string;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
}

export const OptimizedImage = ({
  src,
  alt,
  width = 400,
  height = 300,
  className,
  priority = false,
  fallbackSrc = '/images/placeholder-food.jpg',
  placeholder = 'empty',
  blurDataURL,
}: OptimizedImageProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleError = () => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
      setHasError(false);
    } else {
      setHasError(true);
    }
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  if (hasError) {
    return (
      <PlaceholderImage
        type="food"
        width={width}
        height={height}
        className={className}
        text="Image unavailable"
      />
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {isLoading && (
        <div className="absolute inset-0 z-10">
          <Skeleton className="w-full h-full" />
        </div>
      )}
      <Image
        src={currentSrc}
        alt={alt}
        width={width}
        height={height}
        className={cn(
          "object-cover transition-opacity duration-300",
          isLoading ? "opacity-0" : "opacity-100"
        )}
        priority={priority}
        placeholder={placeholder}
        blurDataURL={blurDataURL}
        onLoad={handleLoad}
        onError={handleError}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    </div>
  );
};

// Specialized image components for different use cases
export const DonationImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <OptimizedImage
    src={src}
    alt={alt}
    width={96}
    height={96}
    className={cn("rounded-lg", className)}
    fallbackSrc="/images/placeholder-donation.jpg"
  />
);

export const AvatarImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <OptimizedImage
    src={src}
    alt={alt}
    width={40}
    height={40}
    className={cn("rounded-full", className)}
    fallbackSrc="/images/placeholder-avatar.jpg"
  />
);

export const SocialImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <OptimizedImage
    src={src}
    alt={alt}
    width={400}
    height={300}
    className={cn("rounded-lg", className)}
    fallbackSrc="/images/placeholder-social.jpg"
  />
);

export const HeroImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <OptimizedImage
    src={src}
    alt={alt}
    width={800}
    height={400}
    className={cn("rounded-lg", className)}
    priority={true}
    fallbackSrc="/images/placeholder-hero.jpg"
  />
);
