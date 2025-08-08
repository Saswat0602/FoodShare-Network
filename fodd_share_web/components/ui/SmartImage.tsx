'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/loader';
import { PlaceholderImage } from './PlaceholderImage';

interface SmartImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
  fallbackType?: 'food' | 'avatar' | 'social' | 'hero' | 'donation';
  fallbackText?: string;
}

export const SmartImage = ({
  src,
  alt,
  width = 400,
  height = 300,
  className,
  priority = false,
  placeholder = 'empty',
  blurDataURL,
  fallbackType = 'food',
  fallbackText = 'Image unavailable',
}: SmartImageProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    setHasError(true);
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  if (hasError) {
    return (
      <PlaceholderImage
        type={fallbackType}
        width={width}
        height={height}
        className={className}
        text={fallbackText}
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
        src={src}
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
  <SmartImage
    src={src}
    alt={alt}
    width={96}
    height={96}
    className={cn("rounded-lg", className)}
    fallbackType="donation"
    fallbackText="Food image"
  />
);

export const AvatarImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <SmartImage
    src={src}
    alt={alt}
    width={40}
    height={40}
    className={cn("rounded-full", className)}
    fallbackType="avatar"
    fallbackText="User"
  />
);

export const SocialImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <SmartImage
    src={src}
    alt={alt}
    width={400}
    height={300}
    className={cn("rounded-lg", className)}
    fallbackType="social"
    fallbackText="Post image"
  />
);

export const HeroImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <SmartImage
    src={src}
    alt={alt}
    width={800}
    height={400}
    className={cn("rounded-lg", className)}
    priority={true}
    fallbackType="hero"
    fallbackText="Hero image"
  />
);

export const FoodImage = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <SmartImage
    src={src}
    alt={alt}
    width={200}
    height={150}
    className={cn("rounded-lg", className)}
    fallbackType="food"
    fallbackText="Food"
  />
);
