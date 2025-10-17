'use client';

import Image, { ImageProps } from 'next/image';
import { useState } from 'react';
import { ImageIcon } from 'lucide-react';

interface OptimizedImageProps extends Omit<ImageProps, 'src'> {
  src: string | null | undefined;
  alt: string;
  fallbackSrc?: string;
  showPlaceholder?: boolean;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
}

/**
 * OptimizedImage component with automatic WebP/AVIF conversion,
 * lazy loading, placeholder, and error handling
 */
export function OptimizedImage({
  src,
  alt,
  fallbackSrc = '/images/placeholder.png',
  showPlaceholder = true,
  objectFit = 'cover',
  className = '',
  width,
  height,
  fill,
  priority = false,
  quality = 85,
  ...props
}: OptimizedImageProps) {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Determine the image source
  const imageSrc = imageError || !src ? fallbackSrc : src;

  // Handle image load error
  const handleError = () => {
    setImageError(true);
    setIsLoading(false);
  };

  // Handle image load complete
  const handleLoad = () => {
    setIsLoading(false);
  };

  // Placeholder component
  const Placeholder = () => (
    <div
      className={`flex items-center justify-center bg-gray-200 dark:bg-gray-800 ${className}`}
      style={
        fill
          ? { position: 'absolute', inset: 0 }
          : width && height
            ? { width, height }
            : {}
      }
    >
      <ImageIcon className="w-12 h-12 text-gray-400" aria-label="Image placeholder" />
    </div>
  );

  // Show placeholder if no src and showPlaceholder is true
  if (!imageSrc && showPlaceholder) {
    return <Placeholder />;
  }

  // Image props configuration
  const imageProps: Partial<ImageProps> = {
    alt,
    src: imageSrc,
    quality,
    priority,
    onError: handleError,
    onLoad: handleLoad,
    className: `${className} ${isLoading ? 'blur-sm' : 'blur-0'} transition-all duration-300`,
    style: {
      objectFit,
      ...props.style,
    },
    ...props,
  };

  // Add size props
  if (fill) {
    imageProps.fill = true;
  } else if (width && height) {
    imageProps.width = width as number;
    imageProps.height = height as number;
  }

  return (
    <div className="relative">
      {isLoading && showPlaceholder && <Placeholder />}
      <Image {...(imageProps as ImageProps)} alt={alt} />
    </div>
  );
}

/**
 * Avatar component optimized for profile pictures
 */
export function OptimizedAvatar({
  src,
  alt,
  size = 48,
  className = '',
}: {
  src: string | null | undefined;
  alt: string;
  size?: number;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-full ${className}`}>
      <OptimizedImage
        src={src}
        alt={alt}
        width={size}
        height={size}
        objectFit="cover"
        className="rounded-full"
        quality={90}
      />
    </div>
  );
}

/**
 * Card image component optimized for cards
 */
export function OptimizedCardImage({
  src,
  alt,
  aspectRatio = '16/9',
  className = '',
}: {
  src: string | null | undefined;
  alt: string;
  aspectRatio?: string;
  className?: string;
}) {
  return (
    <div className={`relative w-full overflow-hidden ${className}`} style={{ aspectRatio }}>
      <OptimizedImage
        src={src}
        alt={alt}
        fill
        objectFit="cover"
        quality={85}
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      />
    </div>
  );
}

/**
 * Background image component with optimization
 */
export function OptimizedBackground({
  src,
  alt,
  className = '',
  children,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      <OptimizedImage
        src={src}
        alt={alt}
        fill
        objectFit="cover"
        quality={75}
        priority={false}
        className="z-0"
      />
      {children && <div className="relative z-10">{children}</div>}
    </div>
  );
}

