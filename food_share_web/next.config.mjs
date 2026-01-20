/** @type {import('next').NextConfig} */
const nextConfig = {
    // Force strict mode for better debugging and standard behavior
    reactStrictMode: true,

    // Enable standalone output for stable Vercel/Docker deployments
    output: 'standalone',

    /* Image Optimization Configuration */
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

    /* Performance Optimizations */
    compiler: {
        removeConsole: process.env.NODE_ENV === 'production' ? {
            exclude: ['error', 'warn'],
        } : false,
    },

    /* Experimental Features */
    experimental: {
        optimizePackageImports: ['lucide-react', 'framer-motion'],
    },
};

export default nextConfig;
