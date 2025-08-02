# FoodShare Network - Complete Backend Design & Architecture

## 🏗️ **Technology Stack**

### **Core Framework & Database**

- **Framework**: NestJS (TypeScript)
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 5.x
- **Cache**: Redis
- **Message Queue**: Bull Queue (Redis-based)
- **File Storage**: AWS S3 / CloudFlare R2
- **Real-time**: Socket.IO
- **Search**: Elasticsearch (optional for advanced search)

### **Authentication & Security**

- **JWT**: @nestjs/jwt
- **Passport**: @nestjs/passport
- **Rate Limiting**: @nestjs/throttler
- **Validation**: class-validator, class-transformer
- **Security**: helmet, bcrypt

### **External Integrations**

- **Push Notifications**: Firebase Admin SDK
- **SMS**: Twilio
- **Email**: SendGrid
- **Maps**: Google Maps API
- **Image Processing**: Sharp
- **Payment**: Stripe (for premium features)

## 📊 **Database Design**

### **Core Tables Schema**

```sql
-- Users table (Main user entity)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    profile_image_url TEXT,
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- User profiles (Extended user information)
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT,
    website VARCHAR(255),
    social_links JSONB DEFAULT '{}',
    preferences JSONB DEFAULT '{}',
    notification_settings JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Organizations (Hotels, Restaurants, NGOs, etc.)
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type organization_type NOT NULL, -- RESTAURANT, HOTEL, GROCERY, NGO, FOOD_BANK, OTHER
    description TEXT,
    website VARCHAR(255),
    logo_url TEXT,
    registration_number VARCHAR(100),
    tax_id VARCHAR(100),
    license_number VARCHAR(100),
    license_expiry DATE,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_documents JSONB DEFAULT '[]',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- User roles and organization membership
CREATE TABLE user_organization_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    role user_role NOT NULL, -- OWNER, ADMIN, MANAGER, VOLUNTEER, MEMBER
    is_primary BOOLEAN DEFAULT FALSE,
    permissions JSONB DEFAULT '[]',
    joined_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(user_id, organization_id, role)
);

-- Addresses (Polymorphic for users and organizations)
CREATE TABLE addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    addressable_id UUID NOT NULL,
    addressable_type address_type NOT NULL, -- USER, ORGANIZATION
    type address_location_type DEFAULT 'PRIMARY', -- PRIMARY, SECONDARY, PICKUP, DELIVERY
    line1 VARCHAR(255) NOT NULL,
    line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    postal_code VARCHAR(20) NOT NULL,
    country VARCHAR(100) NOT NULL DEFAULT 'India',
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Food categories
CREATE TABLE food_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon_url TEXT,
    color_code VARCHAR(7),
    parent_id UUID REFERENCES food_categories(id),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Food donations
CREATE TABLE donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    donor_id UUID NOT NULL, -- Can be user_id or organization_id
    donor_type donor_entity_type NOT NULL, -- USER, ORGANIZATION
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category_id UUID REFERENCES food_categories(id),
    quantity_value DECIMAL(10, 2) NOT NULL,
    quantity_unit quantity_unit_type NOT NULL, -- KG, LITERS, PIECES, SERVINGS
    estimated_servings INTEGER,
    preparation_date TIMESTAMP,
    expiry_date TIMESTAMP NOT NULL,
    pickup_address_id UUID REFERENCES addresses(id),
    special_instructions TEXT,
    allergens TEXT[],
    dietary_info dietary_type[], -- VEGETARIAN, VEGAN, HALAL, KOSHER, GLUTEN_FREE
    status donation_status DEFAULT 'AVAILABLE', -- AVAILABLE, RESERVED, CLAIMED, PICKED_UP, COMPLETED, CANCELLED, EXPIRED
    priority_level priority_type DEFAULT 'MEDIUM', -- LOW, MEDIUM, HIGH, URGENT
    images JSONB DEFAULT '[]',
    tags TEXT[],
    pickup_time_start TIMESTAMP,
    pickup_time_end TIMESTAMP,
    is_recurring BOOLEAN DEFAULT FALSE,
    recurring_pattern JSONB,
    visibility visibility_type DEFAULT 'PUBLIC', -- PUBLIC, PRIVATE, ORGANIZATION_ONLY
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP -- Auto-expiry for listings
);

-- Donation claims (when charity/receiver claims a donation)
CREATE TABLE donation_claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    donation_id UUID REFERENCES donations(id) ON DELETE CASCADE,
    claimant_id UUID NOT NULL, -- User or Organization ID
    claimant_type claimant_entity_type NOT NULL, -- USER, ORGANIZATION
    claimed_quantity DECIMAL(10, 2) NOT NULL,
    status claim_status DEFAULT 'PENDING', -- PENDING, APPROVED, REJECTED, PICKED_UP, COMPLETED, CANCELLED
    pickup_scheduled_at TIMESTAMP,
    pickup_completed_at TIMESTAMP,
    notes TEXT,
    priority_justification TEXT,
    beneficiary_count INTEGER, -- Number of people this will feed
    pickup_method pickup_method_type DEFAULT 'SELF', -- SELF, VOLUNTEER, DELIVERY_SERVICE
    volunteer_id UUID REFERENCES users(id),
    delivery_instructions TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Pickup logs and verification
CREATE TABLE pickup_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID REFERENCES donation_claims(id) ON DELETE CASCADE,
    pickup_by_id UUID REFERENCES users(id), -- Who actually picked up
    pickup_method pickup_method_type NOT NULL,
    pickup_started_at TIMESTAMP,
    pickup_completed_at TIMESTAMP,
    pickup_location POINT,
    delivery_location POINT,
    pre_pickup_photos JSONB DEFAULT '[]',
    post_pickup_photos JSONB DEFAULT '[]',
    quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
    condition_notes TEXT,
    quantity_received DECIMAL(10, 2),
    verification_code VARCHAR(10),
    digital_signature TEXT,
    route_data JSONB, -- GPS tracking data
    created_at TIMESTAMP DEFAULT NOW()
);

-- Ratings and reviews
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_id UUID REFERENCES users(id),
    reviewee_id UUID NOT NULL, -- Can be user or organization
    reviewee_type reviewee_entity_type NOT NULL,
    donation_id UUID REFERENCES donations(id),
    claim_id UUID REFERENCES donation_claims(id),
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review_text TEXT,
    review_type review_type_enum NOT NULL, -- DONOR_REVIEW, RECEIVER_REVIEW, VOLUNTEER_REVIEW
    is_public BOOLEAN DEFAULT TRUE,
    helpful_count INTEGER DEFAULT 0,
    flagged_count INTEGER DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSONB DEFAULT '{}',
    is_read BOOLEAN DEFAULT FALSE,
    is_push_sent BOOLEAN DEFAULT FALSE,
    is_email_sent BOOLEAN DEFAULT FALSE,
    is_sms_sent BOOLEAN DEFAULT FALSE,
    scheduled_at TIMESTAMP,
    expires_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- User sessions and devices
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    device_id VARCHAR(255) NOT NULL,
    device_type device_type_enum NOT NULL, -- MOBILE, WEB, TABLET
    device_name VARCHAR(255),
    fcm_token VARCHAR(500),
    platform platform_type, -- IOS, ANDROID, WEB
    app_version VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    last_active_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Volunteer schedules
CREATE TABLE volunteer_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    volunteer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    day_of_week INTEGER NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    max_pickups_per_day INTEGER DEFAULT 5,
    service_radius_km INTEGER DEFAULT 10,
    preferred_areas JSONB DEFAULT '[]',
    vehicle_type vehicle_type_enum, -- BICYCLE, MOTORCYCLE, CAR, VAN, TRUCK
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Analytics and metrics
CREATE TABLE analytics_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    event_type VARCHAR(100) NOT NULL,
    event_data JSONB DEFAULT '{}',
    session_id VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Audit logs
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id UUID,
    old_values JSONB,
    new_values JSONB,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### **Enums Definition**

```sql
-- Create custom types
CREATE TYPE organization_type AS ENUM (
    'RESTAURANT', 'HOTEL', 'GROCERY', 'SUPERMARKET', 'BAKERY',
    'CATERING', 'NGO', 'FOOD_BANK', 'SHELTER', 'COMMUNITY_CENTER',
    'SCHOOL', 'HOSPITAL', 'OTHER'
);

CREATE TYPE user_role AS ENUM (
    'OWNER', 'ADMIN', 'MANAGER', 'VOLUNTEER', 'MEMBER'
);

CREATE TYPE address_type AS ENUM ('USER', 'ORGANIZATION');
CREATE TYPE address_location_type AS ENUM ('PRIMARY', 'SECONDARY', 'PICKUP', 'DELIVERY');

CREATE TYPE donor_entity_type AS ENUM ('USER', 'ORGANIZATION');
CREATE TYPE claimant_entity_type AS ENUM ('USER', 'ORGANIZATION');
CREATE TYPE reviewee_entity_type AS ENUM ('USER', 'ORGANIZATION');

CREATE TYPE quantity_unit_type AS ENUM ('KG', 'GRAMS', 'LITERS', 'ML', 'PIECES', 'SERVINGS', 'BOXES', 'BAGS');

CREATE TYPE dietary_type AS ENUM ('VEGETARIAN', 'VEGAN', 'HALAL', 'KOSHER', 'GLUTEN_FREE', 'DAIRY_FREE', 'NUT_FREE');

CREATE TYPE donation_status AS ENUM (
    'DRAFT', 'AVAILABLE', 'RESERVED', 'CLAIMED', 'PICKED_UP',
    'COMPLETED', 'CANCELLED', 'EXPIRED'
);

CREATE TYPE claim_status AS ENUM (
    'PENDING', 'APPROVED', 'REJECTED', 'PICKED_UP', 'COMPLETED', 'CANCELLED'
);

CREATE TYPE pickup_method_type AS ENUM ('SELF', 'VOLUNTEER', 'DELIVERY_SERVICE');

CREATE TYPE priority_type AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'URGENT');
CREATE TYPE visibility_type AS ENUM ('PUBLIC', 'PRIVATE', 'ORGANIZATION_ONLY');

CREATE TYPE review_type_enum AS ENUM ('DONOR_REVIEW', 'RECEIVER_REVIEW', 'VOLUNTEER_REVIEW');

CREATE TYPE notification_type AS ENUM (
    'DONATION_AVAILABLE', 'DONATION_CLAIMED', 'PICKUP_SCHEDULED',
    'PICKUP_REMINDER', 'PICKUP_COMPLETED', 'REVIEW_RECEIVED',
    'VERIFICATION_APPROVED', 'SYSTEM_ALERT', 'PROMOTIONAL'
);

CREATE TYPE device_type_enum AS ENUM ('MOBILE', 'WEB', 'TABLET');
CREATE TYPE platform_type AS ENUM ('IOS', 'ANDROID', 'WEB');
CREATE TYPE vehicle_type_enum AS ENUM ('BICYCLE', 'MOTORCYCLE', 'CAR', 'VAN', 'TRUCK');
```

### **Database Indexes (Performance Optimization)**

```sql
-- Users table indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_phone ON users(phone);
CREATE INDEX idx_users_active ON users(is_active) WHERE is_active = true;
CREATE INDEX idx_users_created_at ON users(created_at);

-- Donations table indexes (Critical for performance)
CREATE INDEX idx_donations_status ON donations(status);
CREATE INDEX idx_donations_donor ON donations(donor_id, donor_type);
CREATE INDEX idx_donations_category ON donations(category_id);
CREATE INDEX idx_donations_expiry ON donations(expiry_date);
CREATE INDEX idx_donations_location ON donations(pickup_address_id);
CREATE INDEX idx_donations_created_at ON donations(created_at);
CREATE INDEX idx_donations_available ON donations(status, expiry_date) WHERE status = 'AVAILABLE';
CREATE INDEX idx_donations_search ON donations USING gin(to_tsvector('english', title || ' ' || description));

-- Claims table indexes
CREATE INDEX idx_claims_donation ON donation_claims(donation_id);
CREATE INDEX idx_claims_claimant ON donation_claims(claimant_id, claimant_type);
CREATE INDEX idx_claims_status ON donation_claims(status);
CREATE INDEX idx_claims_pickup_time ON donation_claims(pickup_scheduled_at);
CREATE INDEX idx_claims_volunteer ON donation_claims(volunteer_id);

-- Addresses geospatial index
CREATE INDEX idx_addresses_location ON addresses USING gist(ll_to_earth(latitude, longitude));
CREATE INDEX idx_addresses_entity ON addresses(addressable_id, addressable_type);

-- Notifications indexes
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_type ON notifications(type, created_at);
CREATE INDEX idx_notifications_scheduled ON notifications(scheduled_at) WHERE scheduled_at IS NOT NULL;

-- Reviews indexes
CREATE INDEX idx_reviews_reviewee ON reviews(reviewee_id, reviewee_type);
CREATE INDEX idx_reviews_donation ON reviews(donation_id);
CREATE INDEX idx_reviews_rating ON reviews(rating, created_at);

-- Organization indexes
CREATE INDEX idx_orgs_type ON organizations(type, is_verified);
CREATE INDEX idx_orgs_verified ON organizations(is_verified) WHERE is_verified = true;

-- User sessions indexes
CREATE INDEX idx_sessions_user ON user_sessions(user_id, is_active);
CREATE INDEX idx_sessions_device ON user_sessions(device_id);
CREATE INDEX idx_sessions_fcm ON user_sessions(fcm_token) WHERE fcm_token IS NOT NULL;

-- Analytics indexes
CREATE INDEX idx_analytics_user ON analytics_events(user_id, created_at);
CREATE INDEX idx_analytics_event ON analytics_events(event_type, created_at);
```

## 🚀 **NestJS Project Structure**

### **Project Architecture**

```
src/
├── main.ts                     # Application bootstrap
├── app.module.ts              # Root module
├── config/                    # Configuration files
│   ├── database.config.ts
│   ├── redis.config.ts
│   ├── jwt.config.ts
│   └── app.config.ts
├── common/                    # Shared utilities
│   ├── decorators/
│   ├── filters/
│   ├── guards/
│   ├── interceptors/
│   ├── pipes/
│   ├── middleware/
│   └── constants/
├── database/                  # Database related
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seeds/
│   └── repositories/
├── modules/                   # Feature modules
│   ├── auth/
│   ├── users/
│   ├── organizations/
│   ├── donations/
│   ├── claims/
│   ├── pickups/
│   ├── reviews/
│   ├── notifications/
│   ├── analytics/
│   ├── files/
│   └── maps/
├── shared/                    # Shared services
│   ├── services/
│   ├── providers/
│   └── utils/
└── types/                     # TypeScript types
    ├── entities/
    ├── dtos/
    └── interfaces/
```

## 📡 **API Endpoints Design**

### **Authentication Endpoints**

```typescript
// Authentication Routes
POST   /api/v1/auth/register              # User registration
POST   /api/v1/auth/login                 # User login
POST   /api/v1/auth/refresh               # Refresh JWT token
POST   /api/v1/auth/logout                # User logout
POST   /api/v1/auth/forgot-password       # Forgot password
POST   /api/v1/auth/reset-password        # Reset password
POST   /api/v1/auth/verify-email          # Verify email
POST   /api/v1/auth/verify-phone          # Verify phone
POST   /api/v1/auth/resend-verification   # Resend verification
```

### **User Management Endpoints**

```typescript
// User Routes
GET    /api/v1/users/profile              # Get current user profile
PUT    /api/v1/users/profile              # Update user profile
POST   /api/v1/users/upload-avatar        # Upload profile picture
GET    /api/v1/users/:id/public           # Get public user profile
POST   /api/v1/users/change-password      # Change password
DELETE /api/v1/users/account              # Delete account
GET    /api/v1/users/dashboard            # User dashboard data
GET    /api/v1/users/statistics           # User statistics
```

### **Organization Endpoints**

```typescript
// Organization Routes
POST   /api/v1/organizations              # Create organization
GET    /api/v1/organizations              # List organizations
GET    /api/v1/organizations/:id          # Get organization details
PUT    /api/v1/organizations/:id          # Update organization
DELETE /api/v1/organizations/:id          # Delete organization
POST   /api/v1/organizations/:id/members  # Add member
DELETE /api/v1/organizations/:id/members/:userId # Remove member
PUT    /api/v1/organizations/:id/members/:userId/role # Update member role
POST   /api/v1/organizations/:id/verify   # Submit verification documents
GET    /api/v1/organizations/:id/statistics # Organization statistics
```

### **Donation Endpoints**

```typescript
// Donation Routes
POST   /api/v1/donations                  # Create donation
GET    /api/v1/donations                  # List donations (with filters)
GET    /api/v1/donations/:id              # Get donation details
PUT    /api/v1/donations/:id              # Update donation
DELETE /api/v1/donations/:id              # Delete donation
POST   /api/v1/donations/:id/images       # Upload donation images
GET    /api/v1/donations/search           # Search donations
GET    /api/v1/donations/nearby           # Get nearby donations
POST   /api/v1/donations/:id/report       # Report inappropriate donation
GET    /api/v1/donations/categories       # Get food categories
GET    /api/v1/donations/my-donations     # Get user's donations
```

### **Claims Endpoints**

```typescript
// Claims Routes
POST   /api/v1/donations/:id/claim        # Claim a donation
GET    /api/v1/claims                     # List user's claims
GET    /api/v1/claims/:id                 # Get claim details
PUT    /api/v1/claims/:id                 # Update claim
DELETE /api/v1/claims/:id                 # Cancel claim
POST   /api/v1/claims/:id/approve         # Approve claim (donor)
POST   /api/v1/claims/:id/reject          # Reject claim (donor)
GET    /api/v1/claims/:id/timeline        # Get claim timeline
```

### **Pickup Endpoints**

```typescript
// Pickup Routes
GET    /api/v1/pickups                    # List pickups for volunteer
POST   /api/v1/pickups/:claimId/accept    # Accept pickup as volunteer
POST   /api/v1/pickups/:claimId/start     # Start pickup process
POST   /api/v1/pickups/:claimId/complete  # Complete pickup
POST   /api/v1/pickups/:claimId/photos    # Upload pickup photos
GET    /api/v1/pickups/:claimId/route     # Get optimized route
POST   /api/v1/pickups/:claimId/location  # Update current location
GET    /api/v1/pickups/schedule           # Get volunteer schedule
PUT    /api/v1/pickups/schedule           # Update volunteer schedule
```

### **Review Endpoints**

```typescript
// Review Routes
POST   /api/v1/reviews                    # Create review
GET    /api/v1/reviews                    # List reviews
GET    /api/v1/reviews/:id                # Get review details
PUT    /api/v1/reviews/:id                # Update review
DELETE /api/v1/reviews/:id                # Delete review
GET    /api/v1/users/:id/reviews          # Get user reviews
GET    /api/v1/organizations/:id/reviews  # Get organization reviews
POST   /api/v1/reviews/:id/helpful        # Mark review as helpful
POST   /api/v1/reviews/:id/report         # Report review
```

### **Notification Endpoints**

```typescript
// Notification Routes
GET    /api/v1/notifications              # List notifications
PUT    /api/v1/notifications/:id/read     # Mark as read
PUT    /api/v1/notifications/read-all     # Mark all as read
DELETE /api/v1/notifications/:id          # Delete notification
GET    /api/v1/notifications/settings     # Get notification settings
PUT    /api/v1/notifications/settings     # Update notification settings
POST   /api/v1/notifications/test         # Send test notification
```

### **Analytics Endpoints**

```typescript
// Analytics Routes
GET    /api/v1/analytics/dashboard        # Dashboard analytics
GET    /api/v1/analytics/donations        # Donation analytics
GET    /api/v1/analytics/impact           # Impact metrics
GET    /api/v1/analytics/leaderboard      # User leaderboard
POST   /api/v1/analytics/event            # Track analytics event
GET    /api/v1/analytics/reports          # Generate reports
```

### **File Upload Endpoints**

```typescript
// File Routes
POST   /api/v1/files/upload               # Upload file
GET    /api/v1/files/:id                  # Get file
DELETE /api/v1/files/:id                  # Delete file
POST   /api/v1/files/bulk-upload          # Bulk upload
GET    /api/v1/files/presigned-url        # Get presigned URL for direct upload
```

### **Maps & Location Endpoints**

```typescript
// Maps Routes
GET    /api/v1/maps/geocode               # Geocode address
GET    /api/v1/maps/reverse-geocode       # Reverse geocode coordinates
GET    /api/v1/maps/distance              # Calculate distance
GET    /api/v1/maps/route                 # Get route between points
GET    /api/v1/maps/nearby-places         # Get nearby places
POST   /api/v1/maps/optimize-route        # Optimize multi-stop route
```

## 📦 **Required NestJS Packages**

### **Core Dependencies**

```json
{
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/config": "^3.0.0",
    "@nestjs/jwt": "^10.0.0",
    "@nestjs/passport": "^10.0.0",
    "@nestjs/throttler": "^5.0.0",
    "@nestjs/schedule": "^4.0.0",
    "@nestjs/event-emitter": "^2.0.0",
    "@nestjs/websockets": "^10.0.0",
    "@nestjs/platform-socket.io": "^10.0.0",
    "passport": "^0.6.0",
    "passport-jwt": "^4.0.1",
    "passport-local": "^1.0.0",
    "bcrypt": "^5.1.0",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.1",
    "helmet": "^7.0.0",
    "compression": "^1.7.4"
  }
}
```

### **Database & ORM**

```json
{
  "dependencies": {
    "prisma": "^5.0.0",
    "@prisma/client": "^5.0.0",
    "pg": "^8.11.0"
  },
  "devDependencies": {
    "@types/pg": "^8.10.0"
  }
}
```

### **Redis & Caching**

```json
{
  "dependencies": {
    "@nestjs/cache-manager": "^2.0.0",
    "cache-manager": "^5.2.0",
    "cache-manager-redis-store": "^3.0.0",
    "redis": "^4.6.0",
    "@nestjs/bull": "^10.0.0",
    "bull": "^4.11.0"
  }
}
```

### **File Upload & Storage**

```json
{
  "dependencies": {
    "@nestjs/platform-express": "^10.0.0",
    "multer": "^1.4.5-lts.1",
    "aws-sdk": "^2.1400.0",
    "sharp": "^0.32.0",
    "@aws-sdk/client-s3": "^3.300.0",
    "@aws-sdk/s3-request-presigner": "^3.300.0"
  },
  "devDependencies": {
    "@types/multer": "^1.4.7"
  }
}
```

### **External Services**

```json
{
  "dependencies": {
    "firebase-admin": "^11.10.0",
    "twilio": "^4.14.0",
    "@sendgrid/mail": "^7.7.0",
    "@googlemaps/google-maps-services-js": "^3.3.0",
    "stripe": "^12.0.0",
    "socket.io": "^4.7.0"
  }
}
```

### **Logging & Monitoring**

```json
{
  "dependencies": {
    "winston": "^3.9.0",
    "nest-winston": "^1.9.0",
    "@sentry/node": "^7.50.0",
    "@sentry/integrations": "^7.50.0"
  }
}
```

### **Testing**

```json
{
  "devDependencies": {
    "@nestjs/testing": "^10.0.0",
    "jest": "^29.5.0",
    "supertest": "^6.3.0",
    "@types/jest": "^29.5.0",
    "@types/supertest": "^2.0.12",
    "ts-jest": "^29.1.0"
  }
}
```

## 🏭 **Service Architecture**

### **Core Services**

```typescript
// Authentication Service
@Injectable()
export class AuthService {
  async register(dto: RegisterDto): Promise<AuthResponse>
  async login(dto: LoginDto): Promise<AuthResponse>
  async refreshToken(refreshToken: string): Promise<AuthResponse>
  async logout(userId: string, deviceId: string): Promise<void>
  async forgotPassword(email: string): Promise<void>
  async resetPassword(token: string, password: string): Promise<void>
  async verifyEmail(token: string): Promise<void>
  async verifyPhone(userId: string, otp: string): Promise<void>
}

// User Service
@Injectable()
export class UserService {
  async findById(id: string): Promise<User>
  async updateProfile(id: string, dto: UpdateProfileDto): Promise<User>
  async uploadAvatar(id: string, file: Express.Multer.File): Promise<string>
  async changePassword(id: string, dto: ChangePasswordDto): Promise<void>
  async deleteAccount(id: string): Promise<void>
  async getDashboard(id: string): Promise<DashboardData>
  async getStatistics(id: string): Promise<UserStatistics>
}

// Donation Service
@Injectable()
export class DonationService {
  async create(dto: CreateDonationDto): Promise<Donation>
  async findAll(filters: DonationFiltersDto): Promise<PaginatedResult<Donation>>
  async findById(id: string): Promise<Donation>
  async update(id: string, dto: UpdateDonationDto): Promise<Donation>
  async delete(id: string): Promise<void>
  async search(query: string, filters: SearchFiltersDto): Promise<Donation[]>
  async findNearby(lat: number, lng: number, radius: number): Promise<Donation[]>
  async uploadImages(id: string, files
```
