import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  /* Image Optimization Configuration */
  images: {
    // Image formats to support
    formats: ['image/webp', 'image/avif'],

    // Allowed image domains
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '5500',
        pathname: '/uploads/**',
      },
      {
        protocol: 'https',
        hostname: '*.amazonaws.com', // For S3
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.cloudfront.net', // For CloudFront CDN
        pathname: '/**',
      },
    ],

    // Device sizes for responsive images
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],

    // Image sizes for responsive images
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],

    // Minimum cache TTL in seconds (1 year)
    minimumCacheTTL: 31536000,

    // Enable image optimization
    unoptimized: false,

    // Allowed image quality range
    dangerouslyAllowSVG: false,
    contentDispositionType: 'attachment',
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  /* Performance Optimizations */
  compiler: {
    // Remove console.log in production
    removeConsole: process.env.NODE_ENV === 'production' ? {
      exclude: ['error', 'warn'],
    } : false,
  },

  /* Experimental Features */
  experimental: {
    // Enable optimized image loading
    optimizePackageImports: ['lucide-react', 'framer-motion'],
  },

  // Enable standalone output for Docker/Vercel stability
  output: 'standalone',
};

export default nextConfig;
