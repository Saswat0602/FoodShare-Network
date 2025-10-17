# CDN Setup Guide for FoodShare Network

This guide helps you set up a Content Delivery Network (CDN) for image and static asset optimization.

## 📦 Recommended CDN Solutions

### 1. **AWS CloudFront + S3** (Recommended for Production)
- **Pros:** Seamless AWS integration, global edge locations, cost-effective
- **Cons:** Requires AWS account setup
- **Best for:** Production deployments with existing AWS infrastructure

### 2. **Cloudflare CDN**
- **Pros:** Free tier available, automatic image optimization, easy setup
- **Cons:** Advanced features require paid plans
- **Best for:** Small to medium applications

### 3. **Vercel Image Optimization** (For Next.js)
- **Pros:** Automatic optimization, zero configuration on Vercel
- **Cons:** Limited to Vercel hosting
- **Best for:** Projects hosted on Vercel

## 🚀 Quick Setup - AWS CloudFront + S3

### Step 1: Configure S3 Bucket

\`\`\`bash
# Create S3 bucket (use AWS Console or CLI)
aws s3 mb s3://foodshare-uploads-prod --region us-east-1

# Enable versioning (recommended)
aws s3api put-bucket-versioning \\
  --bucket foodshare-uploads-prod \\
  --versioning-configuration Status=Enabled

# Configure CORS
aws s3api put-bucket-cors \\
  --bucket foodshare-uploads-prod \\
  --cors-configuration file://s3-cors.json
\`\`\`

**s3-cors.json:**
\`\`\`json
{
  "CORSRules": [
    {
      "AllowedHeaders": ["*"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
      "AllowedOrigins": ["https://yourdomain.com", "http://localhost:3000"],
      "ExposeHeaders": ["ETag"],
      "MaxAgeSeconds": 3000
    }
  ]
}
\`\`\`

### Step 2: Create CloudFront Distribution

1. Go to AWS CloudFront Console
2. Create new distribution
3. **Origin Settings:**
   - Origin Domain: `foodshare-uploads-prod.s3.amazonaws.com`
   - Origin Access Control: Create new OAC
   - Enable Origin Shield (optional, reduces S3 costs)

4. **Default Cache Behavior:**
   - Viewer Protocol Policy: Redirect HTTP to HTTPS
   - Allowed HTTP Methods: GET, HEAD, OPTIONS
   - Cache Policy: CachingOptimized
   - Origin Request Policy: CORS-S3Origin
   - Response Headers Policy: CORS-With-Preflight

5. **Settings:**
   - Price Class: Use all edge locations (or select based on budget)
   - Alternate Domain Names (CNAMEs): `cdn.yourdomain.com`
   - SSL Certificate: Request or import ACM certificate

### Step 3: Update Backend Environment Variables

Add to `server/.env`:
\`\`\`bash
# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_S3_BUCKET=foodshare-uploads-prod

# CDN Configuration
CDN_URL=https://d123456789abcd.cloudfront.net
# Or with custom domain:
# CDN_URL=https://cdn.yourdomain.com
\`\`\`

### Step 4: Update Frontend Environment Variables

Add to `food_share_web/.env`:
\`\`\`bash
# Image CDN URL
NEXT_PUBLIC_CDN_URL=https://d123456789abcd.cloudfront.net
# Or with custom domain:
# NEXT_PUBLIC_CDN_URL=https://cdn.yourdomain.com

# API URL
NEXT_PUBLIC_API_URL=http://localhost:5500/api/v1
\`\`\`

### Step 5: Update Next.js Image Configuration

The configuration is already prepared in `next.config.ts`. Update the CDN hostname:

\`\`\`typescript
remotePatterns: [
  {
    protocol: 'https',
    hostname: 'd123456789abcd.cloudfront.net', // Your CloudFront distribution
    pathname: '/**',
  },
  // Or with custom domain:
  {
    protocol: 'https',
    hostname: 'cdn.yourdomain.com',
    pathname: '/**',
  },
]
\`\`\`

## 🔧 Alternative Setup - Cloudflare CDN

### Step 1: Add Your Site to Cloudflare
1. Sign up at cloudflare.com
2. Add your domain
3. Update nameservers as instructed

### Step 2: Enable Image Optimization
1. Navigate to Speed > Optimization
2. Enable "Auto Minify" for JS, CSS, HTML
3. Enable "Brotli" compression
4. Enable "Rocket Loader" (optional)

### Step 3: Configure Image Resizing (Pro Plan Required)
1. Navigate to Speed > Image Resizing
2. Enable Image Resizing
3. Configure transformations

### Step 4: Update Application
No code changes needed! Cloudflare automatically caches static assets.

## 📊 Performance Monitoring

### CloudFront Metrics
Monitor your CDN performance in AWS CloudWatch:
- Cache Hit Rate
- Origin Response Time
- Bytes Downloaded/Uploaded
- Error Rate
- Request Count by Region

### Optimization Tips
1. **Set proper Cache-Control headers**
   \`\`\`typescript
   // In your backend (main.ts or uploads controller)
   res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
   \`\`\`

2. **Use responsive images**
   \`\`\`tsx
   <OptimizedImage
     src="/path/to/image.jpg"
     alt="Description"
     width={800}
     height={600}
     sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
   />
   \`\`\`

3. **Preload critical images**
   \`\`\`tsx
   <OptimizedImage
     src="/hero-image.jpg"
     alt="Hero"
     priority={true}
     fill
   />
   \`\`\`

## 🎯 Cost Optimization

### AWS CloudFront Pricing (Approximate)
- **Data Transfer Out:** $0.085/GB (first 10 TB/month)
- **HTTPS Requests:** $0.0100/10,000 requests
- **Invalidation Requests:** First 1,000/month free

### Cost Savings Tips
1. Use Origin Shield to reduce S3 costs
2. Set long cache TTLs (1 year for immutable files)
3. Use image compression (WebP format reduces size by 25-35%)
4. Implement lazy loading for below-the-fold images
5. Clean up old/unused files regularly

## 🔐 Security Best Practices

1. **Enable Signed URLs for Private Content**
   \`\`\`typescript
   // In backend
   const signedUrl = await uploadsService.generatePresignedUrl(fileId, userId, 3600);
   \`\`\`

2. **Restrict S3 Bucket Access**
   - Use CloudFront Origin Access Control (OAC)
   - Don't make S3 bucket public
   - All access through CloudFront only

3. **Set Security Headers**
   Already configured in backend `main.ts` with Helmet

## 🧪 Testing CDN Configuration

\`\`\`bash
# Test image optimization
curl -I https://your-cdn.cloudfront.net/uploads/test-image.jpg

# Check headers (should see CloudFront headers)
X-Cache: Hit from cloudfront
X-Amz-Cf-Id: ...
Cache-Control: public, max-age=31536000

# Test WebP conversion
curl -H "Accept: image/webp" https://your-cdn.cloudfront.net/uploads/test.jpg
\`\`\`

## 📝 Migration Checklist

- [ ] Create S3 bucket
- [ ] Configure bucket CORS
- [ ] Create CloudFront distribution
- [ ] Request/import SSL certificate
- [ ] Configure custom domain (optional)
- [ ] Update environment variables
- [ ] Update Next.js config
- [ ] Test image uploads
- [ ] Test CDN delivery
- [ ] Monitor performance metrics
- [ ] Set up billing alerts

## 🆘 Troubleshooting

### Images not loading from CDN
- Check CloudFront distribution status (Deployed)
- Verify DNS propagation for custom domain
- Check browser console for CORS errors
- Verify S3 bucket permissions

### Images not optimizing
- Check Next.js image configuration
- Verify Sharp installation (`npm list sharp`)
- Check image format support
- Review Next.js Image Optimization logs

### High CDN costs
- Review CloudFront request metrics
- Check for inefficient cache patterns
- Implement cache warming for popular content
- Consider CloudFront Origin Shield

## 🔗 Resources

- [Next.js Image Optimization](https://nextjs.org/docs/app/building-your-application/optimizing/images)
- [AWS CloudFront Documentation](https://docs.aws.amazon.com/cloudfront/)
- [Sharp Documentation](https://sharp.pixelplumbing.com/)
- [WebP Image Format](https://developers.google.com/speed/webp)

---

**Note:** The application is already configured for CDN usage. Simply update environment variables with your CDN URLs to enable it.

