import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    images: {
        formats: ['image/webp', 'image/avif'],
        remotePatterns: [
            {
                protocol: 'http',
                hostname: 'localhost',
                port: '5500',
                pathname: '/uploads/**',
            },
            {
                protocol: 'https',
                hostname: '*.amazonaws.com',
                pathname: '/**',
            },
            {
                protocol: 'https',
                hostname: '*.cloudfront.net',
                pathname: '/**',
            },
        ],
        deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
        imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
        minimumCacheTTL: 31536000,
        unoptimized: false,
        dangerouslyAllowSVG: false,
        contentDispositionType: 'attachment',
        contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    },
};

export default nextConfig;