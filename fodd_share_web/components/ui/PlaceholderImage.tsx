'use client';

import { cn } from '@/lib/utils';

interface PlaceholderImageProps {
  type?: 'food' | 'avatar' | 'social' | 'hero' | 'donation';
  width?: number;
  height?: number;
  className?: string;
  text?: string;
}

export const PlaceholderImage = ({
  type = 'food',
  width = 400,
  height = 300,
  className,
  text,
}: PlaceholderImageProps) => {
  const getIcon = () => {
    switch (type) {
      case 'food':
        return (
          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case 'avatar':
        return (
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
          </svg>
        );
      case 'social':
        return (
          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 3v-3H4a2 2 0 01-2-2V5z" />
            <path d="M15 7v2a4 4 0 01-4 4H9.828l-1.766 1.767c.28.149.599.233.938.233h2l3 3v-3h2a2 2 0 002-2V9a2 2 0 00-2-2h-1z" />
          </svg>
        );
      case 'hero':
        return (
          <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
          </svg>
        );
      case 'donation':
        return (
          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
          </svg>
        );
      default:
        return (
          <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
          </svg>
        );
    }
  };

  const getBackgroundColor = () => {
    switch (type) {
      case 'food':
        return 'bg-green-100';
      case 'avatar':
        return 'bg-blue-100';
      case 'social':
        return 'bg-purple-100';
      case 'hero':
        return 'bg-gradient-to-br from-blue-100 to-purple-100';
      case 'donation':
        return 'bg-orange-100';
      default:
        return 'bg-gray-100';
    }
  };

  const getTextColor = () => {
    switch (type) {
      case 'food':
        return 'text-green-600';
      case 'avatar':
        return 'text-blue-600';
      case 'social':
        return 'text-purple-600';
      case 'hero':
        return 'text-blue-600';
      case 'donation':
        return 'text-orange-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center",
        getBackgroundColor(),
        getTextColor(),
        className
      )}
      style={{ width, height }}
    >
      {getIcon()}
      {text && (
        <span className="text-xs mt-2 text-center font-medium">
          {text}
        </span>
      )}
    </div>
  );
};
