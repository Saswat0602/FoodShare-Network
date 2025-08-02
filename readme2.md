# FoodShare Network - Complete Backend Design & Architecture

## 🏗️ **Technology Stack & Architecture**

### **Core Technologies**

- **Framework**: NestJS (Node.js)
- **Database**: PostgreSQL 15+
- **ORM**: Prisma 5.x
- **Authentication**: JWT + Refresh Tokens
- **File Storage**: AWS S3 / CloudFront CDN
- **Cache**: Redis
- **Queue**: Bull Queue (Redis-based)
- **Real-time**: Socket.IO
- **Search**: Elasticsearch (optional for advanced search)
- **Monitoring**: Prometheus + Grafana
- **Documentation**: Swagger/OpenAPI

### **Architecture Pattern**

- **Microservices-Ready Modular Monolith**
- **Clean Architecture** with Domain-Driven Design (DDD)
- **CQRS** for complex read/write operations
- **Event-Driven Architecture** for real-time updates
- **Repository Pattern** with Prisma

### **Deployment & Infrastructure**

- **Containerization**: Docker + Docker Compose
- **Orchestration**: Kubernetes (production)
- **Cloud**: AWS/Google Cloud
- **CI/CD**: GitHub Actions
- **Load Balancer**: NGINX
- **SSL**: Let's Encrypt

## 📊 **Complete Database Design**

### **Prisma Schema (schema.prisma)**

```prisma
// This is your Prisma schema file,
// learn more about it in the docs: https://pris.ly/d/prisma-schema

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ============================================
// CORE USER MANAGEMENT
// ============================================

enum UserRole {
  DONOR
  CHARITY
  VOLUNTEER
  ADMIN
}

enum UserType {
  INDIVIDUAL
  RESTAURANT
  HOTEL
  GROCERY_STORE
  FOOD_MANUFACTURER
  CATERING_SERVICE
  CHARITY_ORGANIZATION
  NGO
  COMMUNITY_CENTER
  FOOD_BANK
}

enum VerificationStatus {
  PENDING
  VERIFIED
  REJECTED
  EXPIRED
}

model User {
  id                String              @id @default(cuid())
  email             String              @unique
  phone             String?             @unique
  password          String
  role              UserRole
  userType          UserType
  isActive          Boolean             @default(true)
  isVerified        Boolean             @default(false)
  verificationStatus VerificationStatus @default(PENDING)

  // Profile Information
  profile           UserProfile?

  // Authentication
  refreshTokens     RefreshToken[]
  passwordResets    PasswordReset[]

  // Location
  addresses         Address[]

  // Donations & Claims
  donations         Donation[]
  claims            Claim[]

  // Volunteer Activities
  volunteerPickups  PickupAssignment[]

  // Ratings & Reviews
  givenRatings      Rating[]            @relation("RatingGiver")
  receivedRatings   Rating[]            @relation("RatingReceiver")

  // Notifications
  notifications     Notification[]
  notificationSettings NotificationSettings?

  // Verification Documents
  verificationDocuments VerificationDocument[]

  // Activity Logs
  activityLogs      ActivityLog[]

  // Reports
  reportsMade       Report[]            @relation("ReportMaker")
  reportsReceived   Report[]            @relation("ReportReceived")

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
  lastLoginAt       DateTime?

  @@map("users")
  @@index([email])
  @@index([phone])
  @@index([role])
  @@index([userType])
  @@index([isActive])
  @@index([verificationStatus])
  @@index([createdAt])
}

model UserProfile {
  id                String    @id @default(cuid())
  userId            String    @unique
  user              User      @relation(fields: [userId], references: [id], onDelete: Cascade)

  firstName         String
  lastName          String
  displayName       String?
  avatar            String?
  bio               String?

  // Organization Details (for non-individual users)
  organizationName  String?
  organizationLicense String?
  taxId             String?
  website           String?

  // Contact Information
  contactPerson     String?
  contactPhone      String?
  contactEmail      String?

  // Service Areas & Preferences
  serviceRadius     Float?              @default(10.0) // in kilometers
  operatingHours    Json?               // Store operating hours
  specializations   String[]            @default([])

  // Statistics
  totalDonations    Int                 @default(0)
  totalClaims       Int                 @default(0)
  totalVolunteerHours Float             @default(0)
  impactScore       Float               @default(0)

  // Ratings
  averageRating     Float               @default(0)
  totalRatings      Int                 @default(0)

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("user_profiles")
  @@index([userId])
  @@index([organizationName])
  @@index([averageRating])
}

model Address {
  id                String              @id @default(cuid())
  userId            String
  user              User                @relation(fields: [userId], references: [id], onDelete: Cascade)

  type              String              @default("primary") // primary, secondary, pickup, delivery
  label             String?             // Home, Office, Warehouse

  street            String
  city              String
  state             String
  country           String
  postalCode        String

  latitude          Float
  longitude         Float

  // Additional location details
  landmark          String?
  instructions      String?

  isDefault         Boolean             @default(false)

  // Relations
  donations         Donation[]
  pickupLocations   PickupLocation[]

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("addresses")
  @@index([userId])
  @@index([latitude, longitude])
  @@index([city, state])
}

// ============================================
// AUTHENTICATION & SECURITY
// ============================================

model RefreshToken {
  id                String              @id @default(cuid())
  userId            String
  user              User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  token             String              @unique
  expiresAt         DateTime
  isRevoked         Boolean             @default(false)
  deviceInfo        Json?               // Store device/browser info

  createdAt         DateTime            @default(now())

  @@map("refresh_tokens")
  @@index([userId])
  @@index([token])
  @@index([expiresAt])
}

model PasswordReset {
  id                String              @id @default(cuid())
  userId            String
  user              User                @relation(fields: [userId], references: [id], onDelete: Cascade)
  token             String              @unique
  expiresAt         DateTime
  isUsed            Boolean             @default(false)

  createdAt         DateTime            @default(now())

  @@map("password_resets")
  @@index([userId])
  @@index([token])
  @@index([expiresAt])
}

model VerificationDocument {
  id                String              @id @default(cuid())
  userId            String
  user              User                @relation(fields: [userId], references: [id], onDelete: Cascade)

  documentType      String              // business_license, charity_registration, id_proof
  documentUrl       String
  documentNumber    String?

  status            VerificationStatus  @default(PENDING)
  reviewedBy        String?             // Admin user ID
  reviewedAt        DateTime?
  reviewNotes       String?

  expiresAt         DateTime?

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("verification_documents")
  @@index([userId])
  @@index([status])
  @@index([documentType])
}

// ============================================
// DONATION MANAGEMENT
// ============================================

enum DonationStatus {
  DRAFT
  ACTIVE
  CLAIMED
  PICKED_UP
  COMPLETED
  EXPIRED
  CANCELLED
}

enum FoodCategory {
  FRUITS_VEGETABLES
  BAKERY_ITEMS
  DAIRY_PRODUCTS
  MEAT_SEAFOOD
  PREPARED_MEALS
  PACKAGED_FOODS
  BEVERAGES
  FROZEN_FOODS
  GRAINS_CEREALS
  CONDIMENTS_SPICES
  OTHER
}

enum DonationUrgency {
  LOW
  MEDIUM
  HIGH
  CRITICAL
}

model Donation {
  id                String              @id @default(cuid())
  donorId           String
  donor             User                @relation(fields: [donorId], references: [id], onDelete: Cascade)

  title             String
  description       String?
  category          FoodCategory
  subcategory       String?

  // Quantity & Units
  quantity          Float
  unit              String              // kg, pieces, servings, etc.
  estimatedServings Int?

  // Expiry & Freshness
  expiryDate        DateTime?
  bestBefore        DateTime?
  harvestDate       DateTime?
  freshness         String?             // fresh, good, fair

  // Food Safety
  allergens         String[]            @default([])
  dietaryInfo       String[]            @default([]) // vegetarian, vegan, gluten-free, etc.
  ingredients       String?
  nutritionalInfo   Json?

  // Pickup Information
  addressId         String
  address           Address             @relation(fields: [addressId], references: [id])
  pickupInstructions String?
  availableFrom     DateTime
  availableUntil    DateTime

  // Status & Urgency
  status            DonationStatus      @default(ACTIVE)
  urgency           DonationUrgency     @default(MEDIUM)

  // Visibility & Requirements
  isPublic          Boolean             @default(true)
  requiresTransport Boolean             @default(false)
  requiresRefrigeration Boolean         @default(false)
  specialRequirements String?

  // Images & Documentation
  images            DonationImage[]

  // Claims & Pickups
  claims            Claim[]

  // Ratings & Reviews
  ratings           Rating[]

  // Activity tracking
  viewCount         Int                 @default(0)
  claimCount        Int                 @default(0)

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
  publishedAt       DateTime?
  expiredAt         DateTime?

  @@map("donations")
  @@index([donorId])
  @@index([status])
  @@index([category])
  @@index([urgency])
  @@index([expiryDate])
  @@index([availableFrom, availableUntil])
  @@index([createdAt])
  @@index([addressId])
  @@fulltext([title, description])
}

model DonationImage {
  id                String              @id @default(cuid())
  donationId        String
  donation          Donation            @relation(fields: [donationId], references: [id], onDelete: Cascade)

  imageUrl          String
  thumbnailUrl      String?
  altText           String?
  order             Int                 @default(0)

  createdAt         DateTime            @default(now())

  @@map("donation_images")
  @@index([donationId])
  @@index([order])
}

// ============================================
// CLAIM & PICKUP MANAGEMENT
// ============================================

enum ClaimStatus {
  PENDING
  CONFIRMED
  SCHEDULED
  IN_TRANSIT
  DELIVERED
  COMPLETED
  CANCELLED
  EXPIRED
}

model Claim {
  id                String              @id @default(cuid())
  donationId        String
  donation          Donation            @relation(fields: [donationId], references: [id], onDelete: Cascade)

  claimantId        String
  claimant          User                @relation(fields: [claimantId], references: [id], onDelete: Cascade)

  status            ClaimStatus         @default(PENDING)

  // Requested quantities (can be less than total donation)
  requestedQuantity Float?
  confirmedQuantity Float?

  // Pickup scheduling
  preferredPickupTime DateTime?
  scheduledPickupTime DateTime?
  actualPickupTime  DateTime?

  // Special requirements or notes
  requirements      String?
  notes             String?

  // Pickup assignments
  pickupAssignments PickupAssignment[]

  // Pickup verification
  pickupLogs        PickupLog[]

  // Ratings
  ratings           Rating[]

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt
  confirmedAt       DateTime?
  completedAt       DateTime?

  @@map("claims")
  @@index([donationId])
  @@index([claimantId])
  @@index([status])
  @@index([scheduledPickupTime])
  @@index([createdAt])
}

enum PickupStatus {
  ASSIGNED
  ACCEPTED
  EN_ROUTE
  ARRIVED
  PICKED_UP
  DELIVERED
  COMPLETED
  CANCELLED
}

model PickupAssignment {
  id                String              @id @default(cuid())
  claimId           String
  claim             Claim               @relation(fields: [claimId], references: [id], onDelete: Cascade)

  volunteerId       String?
  volunteer         User?               @relation(fields: [volunteerId], references: [id])

  status            PickupStatus        @default(ASSIGNED)

  // Scheduling
  assignedAt        DateTime            @default(now())
  acceptedAt        DateTime?
  startedAt         DateTime?
  completedAt       DateTime?

  // Route information
  estimatedDistance Float?              // in kilometers
  estimatedDuration Int?                // in minutes
  actualDistance    Float?
  actualDuration    Int?

  // Compensation (if applicable)
  compensation      Float?
  compensationType  String?             // fixed, per_km, hourly

  // Locations for multi-stop routes
  pickupLocations   PickupLocation[]

  // Verification
  pickupLogs        PickupLog[]

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("pickup_assignments")
  @@index([claimId])
  @@index([volunteerId])
  @@index([status])
  @@index([assignedAt])
}

model PickupLocation {
  id                String              @id @default(cuid())
  pickupAssignmentId String
  pickupAssignment  PickupAssignment    @relation(fields: [pickupAssignmentId], references: [id], onDelete: Cascade)

  addressId         String
  address           Address             @relation(fields: [addressId], references: [id])

  type              String              // pickup, delivery
  order             Int                 // Route order

  estimatedArrival  DateTime?
  actualArrival     DateTime?

  notes             String?

  @@map("pickup_locations")
  @@index([pickupAssignmentId])
  @@index([addressId])
  @@index([order])
}

model PickupLog {
  id                String              @id @default(cuid())
  claimId           String?
  claim             Claim?              @relation(fields: [claimId], references: [id])

  pickupAssignmentId String?
  pickupAssignment  PickupAssignment?   @relation(fields: [pickupAssignmentId], references: [id])

  verifiedBy        String              // User ID of verifier

  // Verification details
  verificationPhotos String[]           @default([])
  actualQuantity    Float?
  qualityRating     Int?                // 1-5 scale
  condition         String?             // excellent, good, fair, poor

  // Location verification
  latitude          Float?
  longitude         Float?
  verifiedAt        DateTime            @default(now())

  // Additional notes
  notes             String?
  issues            String?

  // Signatures (base64 encoded)
  donorSignature    String?
  recipientSignature String?

  createdAt         DateTime            @default(now())

  @@map("pickup_logs")
  @@index([claimId])
  @@index([pickupAssignmentId])
  @@index([verifiedAt])
}

// ============================================
// RATING & REVIEW SYSTEM
// ============================================

enum RatingType {
  DONATION_QUALITY
  PICKUP_SERVICE
  OVERALL_EXPERIENCE
  VOLUNTEER_PERFORMANCE
}

model Rating {
  id                String              @id @default(cuid())

  // Relationships
  fromUserId        String
  fromUser          User                @relation("RatingGiver", fields: [fromUserId], references: [id], onDelete: Cascade)

  toUserId          String
  toUser            User                @relation("RatingReceiver", fields: [toUserId], references: [id], onDelete: Cascade)

  donationId        String?
  donation          Donation?           @relation(fields: [donationId], references: [id])

  claimId           String?
  claim             Claim?              @relation(fields: [claimId], references: [id])

  // Rating details
  type              RatingType
  score             Int                 // 1-5 scale
  review            String?

  // Rating criteria (for detailed feedback)
  criteria          Json?               // { punctuality: 5, quality: 4, communication: 5 }

  // Moderation
  isPublic          Boolean             @default(true)
  isFlagged         Boolean             @default(false)
  moderatedBy       String?
  moderatedAt       DateTime?

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("ratings")
  @@index([fromUserId])
  @@index([toUserId])
  @@index([donationId])
  @@index([claimId])
  @@index([type])
  @@index([score])
  @@index([createdAt])
  @@unique([fromUserId, toUserId, donationId, type])
}

// ============================================
// NOTIFICATION SYSTEM
// ============================================

enum NotificationType {
  NEW_DONATION
  DONATION_CLAIMED
  PICKUP_SCHEDULED
  PICKUP_REMINDER
  PICKUP_COMPLETED
  RATING_RECEIVED
  VERIFICATION_STATUS
  SYSTEM_ANNOUNCEMENT
  URGENT_PICKUP
}

enum NotificationPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

model Notification {
  id                String              @id @default(cuid())
  userId            String
  user              User                @relation(fields: [userId], references: [id], onDelete: Cascade)

  type              NotificationType
  priority          NotificationPriority @default(MEDIUM)

  title             String
  message           String
  data              Json?               // Additional structured data

  // Deep linking
  actionUrl         String?
  actionLabel       String?

  // Status
  isRead            Boolean             @default(false)
  isDeleted         Boolean             @default(false)

  // Push notification tracking
  isPushed          Boolean             @default(false)
  pushError         String?

  // Scheduling
  scheduledFor      DateTime?

  createdAt         DateTime            @default(now())
  readAt            DateTime?

  @@map("notifications")
  @@index([userId])
  @@index([type])
  @@index([priority])
  @@index([isRead])
  @@index([scheduledFor])
  @@index([createdAt])
}

model NotificationSettings {
  id                String              @id @default(cuid())
  userId            String              @unique
  user              User                @relation(fields: [userId], references: [id], onDelete: Cascade)

  // Push notification preferences
  pushEnabled       Boolean             @default(true)
  pushTokens        String[]            @default([]) // FCM tokens for multiple devices

  // Email preferences
  emailEnabled      Boolean             @default(true)
  emailFrequency    String              @default("immediate") // immediate, daily, weekly

  // SMS preferences
  smsEnabled        Boolean             @default(false)

  // Notification type preferences
  newDonations      Boolean             @default(true)
  pickupReminders   Boolean             @default(true)
  ratings           Boolean             @default(true)
  systemMessages    Boolean             @default(true)
  marketing         Boolean             @default(false)

  // Quiet hours
  quietHoursEnabled Boolean             @default(false)
  quietHoursStart   String?             // "22:00"
  quietHoursEnd     String?             // "08:00"

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("notification_settings")
}

// ============================================
// REPORTING & MODERATION
// ============================================

enum ReportType {
  INAPPROPRIATE_CONTENT
  FAKE_DONATION
  NO_SHOW
  POOR_QUALITY
  SAFETY_CONCERN
  SPAM
  HARASSMENT
  OTHER
}

enum ReportStatus {
  PENDING
  UNDER_REVIEW
  RESOLVED
  DISMISSED
}

model Report {
  id                String              @id @default(cuid())

  reporterId        String
  reporter          User                @relation("ReportMaker", fields: [reporterId], references: [id], onDelete: Cascade)

  reportedUserId    String?
  reportedUser      User?               @relation("ReportReceived", fields: [reportedUserId], references: [id])

  donationId        String?
  claimId           String?

  type              ReportType
  status            ReportStatus        @default(PENDING)

  title             String
  description       String
  evidence          String[]            @default([]) // URLs to evidence files

  // Resolution
  resolvedBy        String?             // Admin user ID
  resolvedAt        DateTime?
  resolution        String?

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("reports")
  @@index([reporterId])
  @@index([reportedUserId])
  @@index([type])
  @@index([status])
  @@index([createdAt])
}

// ============================================
// ANALYTICS & TRACKING
// ============================================

model ActivityLog {
  id                String              @id @default(cuid())
  userId            String?
  user              User?               @relation(fields: [userId], references: [id], onDelete: Cascade)

  entity            String              // donation, claim, user, etc.
  entityId          String?
  action            String              // created, updated, deleted, viewed

  // Request details
  ipAddress         String?
  userAgent         String?

  // Additional context
  metadata          Json?

  createdAt         DateTime            @default(now())

  @@map("activity_logs")
  @@index([userId])
  @@index([entity, entityId])
  @@index([action])
  @@index([createdAt])
}

// ============================================
// SYSTEM CONFIGURATION
// ============================================

model SystemSetting {
  id                String              @id @default(cuid())
  key               String              @unique
  value             String
  dataType          String              @default("string") // string, number, boolean, json
  category          String              @default("general")
  description       String?
  isPublic          Boolean             @default(false)

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("system_settings")
  @@index([category])
}

// ============================================
// SEARCH & DISCOVERY
// ============================================

model SavedSearch {
  id                String              @id @default(cuid())
  userId            String
  user              User                @relation(fields: [userId], references: [id], onDelete: Cascade)

  name              String
  searchQuery       Json                // Serialized search parameters

  isActive          Boolean             @default(true)
  notifyOnMatch     Boolean             @default(false)

  createdAt         DateTime            @default(now())
  updatedAt         DateTime            @updatedAt

  @@map("saved_searches")
  @@index([userId])
}
```

## 📦 **Required NestJS Packages & Dependencies**

### **Core Framework & Database**

```json
{
  "dependencies": {
    "@nestjs/common": "^10.0.0",
    "@nestjs/core": "^10.0.0",
    "@nestjs/platform-express": "^10.0.0",
    "@nestjs/platform-socket.io": "^10.0.0",
    "@nestjs/websockets": "^10.0.0",
    "prisma": "^5.0.0",
    "@prisma/client": "^5.0.0",
    "postgresql": "0.0.1"
  }
}
```

### **Authentication & Security**

```json
{
  "dependencies": {
    "@nestjs/jwt": "^10.1.0",
    "@nestjs/passport": "^10.0.0",
    "passport": "^0.6.0",
    "passport-jwt": "^4.0.1",
    "passport-local": "^1.0.0",
    "bcryptjs": "^2.4.3",
    "helmet": "^7.0.0",
    "@nestjs/throttler": "^4.2.1",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.1"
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
    "@aws-sdk/client-s3": "^3.350.0",
    "sharp": "^0.32.1",
    "uuid": "^9.0.0"
  }
}
```

### **Caching & Queue**

```json
{
  "dependencies": {
    "@nestjs/cache-manager": "^2.0.1",
    "cache-manager": "^5.2.0",
    "cache-manager-redis-yet": "^4.1.2",
    "@nestjs/bull": "^10.0.1",
    "bull": "^4.11.3",
    "redis": "^4.6.7"
  }
}
```

### **Email & Notifications**

```json
{
  "dependencies": {
    "@nestjs/mailer": "^1.8.1",
    "nodemailer": "^6.9.3",
    "handlebars": "^4.7.7",
    "firebase-admin": "^11.9.0",
    "node-cron": "^3.0.2"
  }
}
```

### **Validation & Documentation**

```json
{
  "dependencies": {
    "@nestjs/swagger": "^7.1.0",
    "swagger-ui-express": "^4.6.3",
    "class-validator": "^0.14.0",
    "class-transformer": "^0.5.1"
  }
}
```

### **Development & Testing**

```json
{
  "devDependencies": {
    "@nestjs/cli": "^10.0.0",
    "@nestjs/schematics": "^10.0.0",
    "@nestjs/testing": "^10.0.0",
    "@types/express": "^4.17.17",
    "@types/jest": "^29.5.2",
    "@types/node": "^20.3.1",
    "@types/supertest": "^2.0.12",
    "jest": "^29.5.0",
    "supertest": "^6.3.3",
    "ts-jest": "^29.1.0",
    "typescript": "^5.1.3"
  }
}
```

## 🗂️ **Project Structure**

```
src/
├── main.ts                           # Application entry point
├── app.module.ts                     # Root module
├── common/                           # Shared utilities
│   ├── decorators/                   # Custom decorators
│   ├── filters/                      # Exception filters
│   ├── guards/                       # Route guards
│   ├── interceptors/                 # Request/Response interceptors
│   ├── middleware/                   # Custom middleware
│   ├── pipes/                        # Validation pipes
│   └── utils/                        # Utility functions
├── config/                           # Configuration files
│   ├── database.config.ts
│   ├── auth.config.ts
│   ├── storage.config.ts
│   ├── notification.config.ts
│   └── app.config.ts
├── database/                         # Database related files
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seeds/
│   └── repositories/                 # Repository pattern implementations
├── modules/                          # Feature modules
│   ├── auth/                         # Authentication module
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── strategies/
│   │   ├── guards/
│   │   └── dto/
│   ├── users/                        # User management
│   │   ├── users.module.ts
│   │   ├── users.controller.ts
│   │   ├── users.service.ts
│   │   ├── user-profile.service.ts
│   │   └── dto/
│   ├── donations/                    # Donation management
│   │   ├── donations.module.ts
│   │   ├── donations.controller.ts
│   │   ├── donations.service.ts
│   │   ├── donation-images.service.ts
│   │   └── dto/
│   ├── claims/                       # Claim management
│   │   ├── claims.module.ts
│   │   ├── claims.controller.ts
│   │   ├── claims.service.ts
│   │   └── dto/
│   ├── pickups/                      # Pickup coordination
│   │   ├── pickups.module.ts
│   │   ├── pickups.controller.ts
│   │   ├── pickups.service.ts
│   │   ├── pickup-assignments.service.ts
│   │   ├── pickup-logs.service.ts
│   │   └── dto/
│   ├── ratings/                      # Rating system
│   │   ├── ratings.module.ts
│   │   ├── ratings.controller.ts
│   │   ├── ratings.service.ts
│   │   └── dto/
│   ├── notifications/                # Notification system
│   │   ├── notifications.module.ts
│   │   ├── notifications.controller.ts
│   │   ├── notifications.service.ts
│   │   ├── push-notification.service.ts
│   │   ├── email-notification.service.ts
│   │   └── dto/
│   ├── search/                       # Search & filtering
│   │   ├── search.module.ts
│   │   ├── search.controller.ts
│   │   ├── search.service.ts
│   │   └── dto/
│   ├── uploads/                      # File upload handling
│   │   ├── uploads.module.ts
│   │   ├── uploads.controller.ts
│   │   ├── uploads.service.ts
│   │   └── dto/
│   ├── analytics/                    # Analytics & reporting
│   │   ├── analytics.module.ts
│   │   ├── analytics.controller.ts
│   │   ├── analytics.service.ts
│   │   └── dto/
│   ├── reports/                      # User reporting system
│   │   ├── reports.module.ts
│   │   ├── reports.controller.ts
│   │   ├── reports.service.ts
│   │   └── dto/
│   ├── verification/                 # Document verification
│   │   ├── verification.module.ts
│   │   ├── verification.controller.ts
│   │   ├── verification.service.ts
│   │   └── dto/
│   ├── admin/                        # Admin panel
│   │   ├── admin.module.ts
│   │   ├── admin.controller.ts
│   │   ├── admin.service.ts
│   │   └── dto/
│   └── websocket/                    # Real-time communication
│       ├── websocket.module.ts
│       ├── websocket.gateway.ts
│       └── websocket.service.ts
├── shared/                           # Shared services
│   ├── database/
│   │   ├── database.module.ts
│   │   └── prisma.service.ts
│   ├── storage/
│   │   ├── storage.module.ts
│   │   └── s3.service.ts
│   ├── cache/
│   │   ├── cache.module.ts
│   │   └── redis.service.ts
│   ├── queue/
│   │   ├── queue.module.ts
│   │   └── bull.service.ts
│   └── location/
│       ├── location.module.ts
│       └── geocoding.service.ts
└── types/                            # TypeScript types
    ├── auth.types.ts
    ├── donation.types.ts
    ├── notification.types.ts
    └── common.types.ts
```

## 🚀 **Complete API Endpoints Documentation**

### **Authentication Endpoints**

#### **POST /auth/register**

Register a new user

```typescript
// Request Body
{
  email: string;
  phone?: string;
  password: string;
  role: UserRole;
  userType: UserType;
  profile: {
    firstName: string;
    lastName: string;
    organizationName?: string;
    organizationLicense?: string;
  };
  address: {
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    latitude: number;
    longitude: number;
  };
}

// Response
{
  user: UserEntity;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}
```

#### **POST /auth/login**

User login

```typescript
// Request Body
{
  email: string;
  password: string;
  deviceInfo?: {
    deviceId: string;
    platform: string;
    version: string;
  };
}

// Response
{
  user: UserEntity;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}
```

#### **POST /auth/refresh**

Refresh access token

```typescript
// Request Body
{
  refreshToken: string;
}

// Response
{
  accessToken: string;
  refreshToken: string;
}
```

#### **POST /auth/forgot-password**

Request password reset

```typescript
// Request Body
{
  email: string;
}

// Response
{
  message: string;
  resetTokenExpiry: Date;
}
```

#### **POST /auth/reset-password**

Reset password with token

```typescript
// Request Body
{
  token: string;
  newPassword: string;
}

// Response
{
  message: string;
}
```

#### **POST /auth/verify-email**

Verify email address

```typescript
// Request Body
{
  token: string;
}

// Response
{
  message: string;
}
```

#### **POST /auth/logout**

Logout user

```typescript
// Headers: Authorization: Bearer <token>
// Response
{
  message: string;
}
```

### **User Management Endpoints**

#### **GET /users/profile**

Get current user profile

```typescript
// Headers: Authorization: Bearer <token>
// Response
{
  user: UserEntity;
  profile: UserProfileEntity;
  addresses: AddressEntity[];
  statistics: {
    totalDonations: number;
    totalClaims: number;
    averageRating: number;
    impactScore: number;
  };
}
```

#### **PUT /users/profile**

Update user profile

```typescript
// Request Body
{
  profile: Partial<UserProfileEntity>;
  addresses?: AddressEntity[];
}

// Response
{
  user: UserEntity;
  profile: UserProfileEntity;
}
```

#### **POST /users/addresses**

Add new address

```typescript
// Request Body
{
  type: string;
  label?: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  landmark?: string;
  instructions?: string;
  isDefault: boolean;
}

// Response
{
  address: AddressEntity;
}
```

#### **GET /users/:id**

Get public user profile

```typescript
// Response
{
  user: PublicUserEntity;
  profile: PublicUserProfileEntity;
  ratings: {
    average: number;
    count: number;
    distribution: Record<number, number>;
  }
}
```

### **Donation Management Endpoints**

#### **GET /donations**

List donations with filters

```typescript
// Query Parameters
{
  page?: number;
  limit?: number;
  category?: FoodCategory;
  urgency?: DonationUrgency;
  latitude?: number;
  longitude?: number;
  radius?: number; // in km
  status?: DonationStatus;
  search?: string;
  sortBy?: 'createdAt' | 'expiryDate' | 'distance';
  sortOrder?: 'asc' | 'desc';
}

// Response
{
  donations: DonationEntity[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  filters: {
    categories: string[];
    urgencyLevels: string[];
    availableStatuses: string[];
  };
}
```

#### **GET /donations/:id**

Get donation details

```typescript
// Response
{
  donation: DonationEntity;
  donor: PublicUserEntity;
  images: DonationImageEntity[];
  claims: ClaimEntity[];
  ratings: RatingEntity[];
  isClaimedByUser: boolean;
  distance?: number;
}
```

#### **POST /donations**

Create new donation

```typescript
// Request Body
{
  title: string;
  description?: string;
  category: FoodCategory;
  subcategory?: string;
  quantity: number;
  unit: string;
  estimatedServings?: number;
  expiryDate?: Date;
  bestBefore?: Date;
  allergens: string[];
  dietaryInfo: string[];
  ingredients?: string;
  addressId: string;
  pickupInstructions?: string;
  availableFrom: Date;
  availableUntil: Date;
  urgency: DonationUrgency;
  requiresTransport: boolean;
  requiresRefrigeration: boolean;
  specialRequirements?: string;
  images: string[]; // Image URLs
}

// Response
{
  donation: DonationEntity;
}
```

#### **PUT /donations/:id**

Update donation

```typescript
// Request Body (same as POST but partial)
// Response
{
  donation: DonationEntity;
}
```

#### **DELETE /donations/:id**

Delete donation

```typescript
// Response
{
  message: string;
}
```

#### **POST /donations/:id/claim**

Claim a donation

```typescript
// Request Body
{
  requestedQuantity?: number;
  preferredPickupTime?: Date;
  requirements?: string;
  notes?: string;
}

// Response
{
  claim: ClaimEntity;
}
```

### **Claim Management Endpoints**

#### **GET /claims**

Get user's claims

```typescript
// Query Parameters
{
  page?: number;
  limit?: number;
  status?: ClaimStatus;
  role?: 'claimant' | 'donor';
}

// Response
{
  claims: ClaimEntity[];
  pagination: PaginationEntity;
}
```

#### **GET /claims/:id**

Get claim details

```typescript
// Response
{
  claim: ClaimEntity;
  donation: DonationEntity;
  claimant: PublicUserEntity;
  donor: PublicUserEntity;
  pickupAssignments: PickupAssignmentEntity[];
  pickupLogs: PickupLogEntity[];
}
```

#### **PUT /claims/:id/confirm**

Confirm claim (donor action)

```typescript
// Request Body
{
  confirmedQuantity: number;
  scheduledPickupTime: Date;
  notes?: string;
}

// Response
{
  claim: ClaimEntity;
}
```

#### **PUT /claims/:id/cancel**

Cancel claim

```typescript
// Request Body
{
  reason: string;
}

// Response
{
  claim: ClaimEntity;
}
```

### **Pickup Management Endpoints**

#### **GET /pickups**

Get pickup assignments

```typescript
// Query Parameters
{
  status?: PickupStatus;
  volunteerId?: string;
  date?: string; // YYYY-MM-DD
}

// Response
{
  pickups: PickupAssignmentEntity[];
}
```

#### **POST /pickups/:id/accept**

Accept pickup assignment

```typescript
// Response
{
  pickup: PickupAssignmentEntity;
}
```

#### **POST /pickups/:id/start**

Start pickup journey

```typescript
// Request Body
{
  latitude: number;
  longitude: number;
}

// Response
{
  pickup: PickupAssignmentEntity;
  route: {
    distance: number;
    duration: number;
    steps: RouteStepEntity[];
  };
}
```

#### **POST /pickups/:id/verify**

Verify pickup completion

```typescript
// Request Body
{
  verificationPhotos: string[];
  actualQuantity: number;
  qualityRating: number;
  condition: string;
  latitude: number;
  longitude: number;
  notes?: string;
  issues?: string;
  donorSignature?: string;
  recipientSignature?: string;
}

// Response
{
  pickupLog: PickupLogEntity;
}
```

### **Rating & Review Endpoints**

#### **POST /ratings**

Submit rating

```typescript
// Request Body
{
  toUserId: string;
  donationId?: string;
  claimId?: string;
  type: RatingType;
  score: number; // 1-5
  review?: string;
  criteria?: Record<string, number>;
}

// Response
{
  rating: RatingEntity;
}
```

#### **GET /ratings**

Get ratings

```typescript
// Query Parameters
{
  userId?: string;
  donationId?: string;
  type?: RatingType;
  page?: number;
  limit?: number;
}

// Response
{
  ratings: RatingEntity[];
  statistics: {
    averageScore: number;
    totalCount: number;
    distribution: Record<number, number>;
  };
}
```

### **Notification Endpoints**

#### **GET /notifications**

Get user notifications

```typescript
// Query Parameters
{
  page?: number;
  limit?: number;
  unreadOnly?: boolean;
  type?: NotificationType;
}

// Response
{
  notifications: NotificationEntity[];
  unreadCount: number;
  pagination: PaginationEntity;
}
```

#### **PUT /notifications/:id/read**

Mark notification as read

```typescript
// Response
{
  notification: NotificationEntity;
}
```

#### **PUT /notifications/read-all**

Mark all notifications as read

```typescript
// Response
{
  message: string;
  updatedCount: number;
}
```

#### **GET /notifications/settings**

Get notification preferences

```typescript
// Response
{
  settings: NotificationSettingsEntity;
}
```

#### **PUT /notifications/settings**

Update notification preferences

```typescript
// Request Body
{
  pushEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  newDonations: boolean;
  pickupReminders: boolean;
  ratings: boolean;
  systemMessages: boolean;
  marketing: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart?: string;
  quietHoursEnd?: string;
}

// Response
{
  settings: NotificationSettingsEntity;
}
```

### **Search & Discovery Endpoints**

#### **GET /search/donations**

Advanced donation search

```typescript
// Query Parameters
{
  q?: string; // Full-text search
  category?: FoodCategory[];
  urgency?: DonationUrgency[];
  latitude?: number;
  longitude?: number;
  radius?: number;
  availableFrom?: Date;
  availableUntil?: Date;
  allergens?: string[];
  dietaryInfo?: string[];
  minQuantity?: number;
  maxQuantity?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

// Response
{
  donations: DonationEntity[];
  facets: {
    categories: FacetEntity[];
    urgencies: FacetEntity[];
    locations: LocationFacetEntity[];
  };
  pagination: PaginationEntity;
}
```

#### **GET /search/suggestions**

Get search suggestions

```typescript
// Query Parameters
{
  q: string;
  type?: 'donations' | 'users' | 'locations';
}

// Response
{
  suggestions: string[];
}
```

### **File Upload Endpoints**

#### **POST /uploads/images**

Upload images

```typescript
// Request: multipart/form-data
// Files: image files

// Response
{
  images: {
    original: string;
    thumbnail: string;
    medium: string;
  }
  [];
}
```

#### **POST /uploads/documents**

Upload verification documents

```typescript
// Request: multipart/form-data
// Files: document files

// Response
{
  documents: {
    url: string;
    type: string;
    size: number;
  }
  [];
}
```

### **Analytics Endpoints**

#### **GET /analytics/dashboard**

Get dashboard analytics

```typescript
// Query Parameters
{
  period?: 'week' | 'month' | 'quarter' | 'year';
  role?: UserRole;
}

// Response
{
  totalDonations: number;
  totalClaims: number;
  totalUsers: number;
  impactMetrics: {
    foodSaved: number; // in kg
    mealsProvided: number;
    co2Reduced: number; // in kg
  };
  trends: {
    donations: TrendDataEntity[];
    claims: TrendDataEntity[];
    users: TrendDataEntity[];
  };
  topCategories: CategoryStatsEntity[];
  topLocations: LocationStatsEntity[];
}
```

#### **GET /analytics/user-stats**

Get user-specific analytics

```typescript
// Response
{
  totalDonations: number;
  totalClaims: number;
  totalPickups: number;
  impactScore: number;
  ratings: {
    average: number;
    count: number;
    recent: RatingEntity[];
  };
  monthly: MonthlyStatsEntity[];
  categories: CategoryStatsEntity[];
}
```

### **Admin Endpoints**

#### **GET /admin/users**

Get all users (admin only)

```typescript
// Query Parameters
{
  role?: UserRole;
  verificationStatus?: VerificationStatus;
  page?: number;
  limit?: number;
  search?: string;
}

// Response
{
  users: UserEntity[];
  pagination: PaginationEntity;
}
```

#### **PUT /admin/users/:id/verify**

Verify user (admin only)

```typescript
// Request Body
{
  status: VerificationStatus;
  notes?: string;
}

// Response
{
  user: UserEntity;
}
```

#### **GET /admin/reports**

Get user reports (admin only)

```typescript
// Query Parameters
{
  status?: ReportStatus;
  type?: ReportType;
  page?: number;
  limit?: number;
}

// Response
{
  reports: ReportEntity[];
  pagination: PaginationEntity;
}
```

#### **PUT /admin/reports/:id/resolve**

Resolve report (admin only)

```typescript
// Request Body
{
  status: ReportStatus;
  resolution: string;
}

// Response
{
  report: ReportEntity;
}
```

## 🔧 **Core Services Implementation**

### **Prisma Service**

```typescript
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  async cleanDb() {
    if (process.env.NODE_ENV === 'production') return;

    const tablenames = await this.$queryRaw<
      Array<{ tablename: string }>
    >`SELECT tablename FROM pg_tables WHERE schemaname='public'`;

    const tables = tablenames
      .map(({ tablename }) => tablename)
      .filter((name) => name !== '_prisma_migrations')
      .map((name) => `"public"."${name}"`)
      .join(', ');

    try {
      await this.$executeRawUnsafe(`TRUN npm ci --only=production && npm cache clean --force
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:18-alpine AS production

WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
```

#### **docker-compose.yml**

```yaml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://foodshare:password@postgres:5432/foodshare_db
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=${JWT_SECRET}
      - AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
      - AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}
      - AWS_S3_BUCKET=${AWS_S3_BUCKET}
    depends_on:
      - postgres
      - redis
    volumes:
      - ./uploads:/app/uploads
    restart: unless-stopped

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=foodshare_db
      - POSTGRES_USER=foodshare
      - POSTGRES_PASSWORD=password
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./scripts/init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/ssl/certs
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

### **Environment Configuration**

#### **.env.example**

```bash
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/foodshare_db"

# Authentication
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Redis
REDIS_URL="redis://localhost:6379"

# AWS S3
AWS_ACCESS_KEY_ID="your-aws-access-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret-key"
AWS_S3_BUCKET="foodshare-uploads"
AWS_REGION="us-west-2"
AWS_CLOUDFRONT_URL="https://your-cloudfront-domain.com"

# Email Service (SendGrid/SES)
EMAIL_SERVICE="sendgrid"
SENDGRID_API_KEY="your-sendgrid-api-key"
EMAIL_FROM="noreply@foodshare.app"

# SMS Service (Twilio)
TWILIO_ACCOUNT_SID="your-twilio-account-sid"
TWILIO_AUTH_TOKEN="your-twilio-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"

# Firebase (Push Notifications)
FIREBASE_PROJECT_ID="your-firebase-project"
FIREBASE_PRIVATE_KEY="your-firebase-private-key"
FIREBASE_CLIENT_EMAIL="your-firebase-client-email"

# Google Maps API
GOOGLE_MAPS_API_KEY="your-google-maps-api-key"

# Application
PORT=3000
NODE_ENV=development
API_PREFIX="api/v1"
CORS_ORIGIN="http://localhost:3001"

# File Upload
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_IMAGE_TYPES="image/jpeg,image/png,image/webp"
ALLOWED_DOCUMENT_TYPES="application/pdf,image/jpeg,image/png"

# Rate Limiting
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100

# Monitoring
ENABLE_SWAGGER=true
LOG_LEVEL=info
```

## 🔄 **Event-Driven Architecture & Queue Processing**

### **Event System**

```typescript
// events/donation.events.ts
export class DonationCreatedEvent {
  constructor(
    public readonly donation: Donation,
    public readonly donor: User
  ) {}
}

export class DonationClaimedEvent {
  constructor(
    public readonly claim: Claim,
    public readonly donation: Donation,
    public readonly claimant: User
  ) {}
}

// Event handlers
@EventsHandler(DonationCreatedEvent)
export class DonationCreatedHandler
  implements IEventHandler<DonationCreatedEvent>
{
  constructor(
    private notificationService: NotificationService,
    private searchService: SearchService
  ) {}

  async handle(event: DonationCreatedEvent) {
    // Index for search
    await this.searchService.indexDonation(event.donation);

    // Notify nearby charities
    await this.notificationService.notifyNearbyCharities(event.donation);

    // Update donor statistics
    await this.updateDonorStats(event.donor.id);
  }
}
```

### **Queue Configuration**

```typescript
// queue/processors/notification.processor.ts
@Processor("notification")
export class NotificationProcessor {
  constructor(
    private pushService: PushNotificationService,
    private emailService: EmailService,
    private prisma: PrismaService
  ) {}

  @Process("send-push")
  async handlePushNotification(
    job: Job<{ userId: string; notification: any }>
  ) {
    const { userId, notification } = job.data;

    const userSettings = await this.prisma.notificationSettings.findUnique({
      where: { userId },
    });

    if (userSettings?.pushTokens?.length > 0) {
      await this.pushService.sendMulticast({
        tokens: userSettings.pushTokens,
        notification: {
          title: notification.title,
          body: notification.message,
        },
        data: notification.data,
      });
    }
  }

  @Process("send-email")
  async handleEmailNotification(
    job: Job<{ userId: string; templateData: any }>
  ) {
    const { userId, templateData } = job.data;

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    await this.emailService.sendTemplateEmail({
      to: user.email,
      template: templateData.template,
      context: {
        userName: user.profile.firstName,
        ...templateData.data,
      },
    });
  }
}

// Cron jobs for cleanup and maintenance
@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  @Cron("0 0 * * *") // Daily at midnight
  async expireDonations() {
    await this.prisma.donation.updateMany({
      where: {
        status: "ACTIVE",
        availableUntil: {
          lt: new Date(),
        },
      },
      data: {
        status: "EXPIRED",
        expiredAt: new Date(),
      },
    });
  }

  @Cron("0 2 * * *") // Daily at 2 AM
  async cleanupOldNotifications() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    await this.prisma.notification.deleteMany({
      where: {
        createdAt: {
          lt: thirtyDaysAgo,
        },
        isRead: true,
      },
    });
  }

  @Cron("0 */4 * * *") // Every 4 hours
  async updateUserRatings() {
    const users = await this.prisma.user.findMany({
      where: {
        receivedRatings: {
          some: {},
        },
      },
      include: {
        receivedRatings: true,
      },
    });

    for (const user of users) {
      const totalRatings = user.receivedRatings.length;
      const averageRating =
        user.receivedRatings.reduce((sum, rating) => sum + rating.score, 0) /
        totalRatings;

      await this.prisma.userProfile.update({
        where: { userId: user.id },
        data: {
          averageRating,
          totalRatings,
        },
      });
    }
  }
}
```

## 🔍 **Advanced Search Implementation**

### **Search Service with Elasticsearch**

```typescript
@Injectable()
export class SearchService {
  constructor(
    @Inject("ELASTICSEARCH_CLIENT")
    private readonly elasticClient: Client,
    private prisma: PrismaService
  ) {}

  async indexDonation(donation: any) {
    await this.elasticClient.index({
      index: "donations",
      id: donation.id,
      body: {
        title: donation.title,
        description: donation.description,
        category: donation.category,
        urgency: donation.urgency,
        quantity: donation.quantity,
        expiryDate: donation.expiryDate,
        location: {
          lat: donation.address.latitude,
          lon: donation.address.longitude,
        },
        donor: {
          id: donation.donor.id,
          name: donation.donor.profile.displayName,
          rating: donation.donor.profile.averageRating,
        },
        createdAt: donation.createdAt,
        status: donation.status,
      },
    });
  }

  async searchDonations(searchDto: SearchDonationsDto) {
    const {
      query,
      category,
      urgency,
      latitude,
      longitude,
      radius = 10,
      page = 1,
      limit = 20,
    } = searchDto;

    const must = [];
    const filter = [];

    // Text search
    if (query) {
      must.push({
        multi_match: {
          query,
          fields: ["title^2", "description"],
          fuzziness: "AUTO",
        },
      });
    }

    // Category filter
    if (category?.length > 0) {
      filter.push({
        terms: { category },
      });
    }

    // Urgency filter
    if (urgency?.length > 0) {
      filter.push({
        terms: { urgency },
      });
    }

    // Location-based search
    if (latitude && longitude) {
      filter.push({
        geo_distance: {
          distance: `${radius}km`,
          location: {
            lat: latitude,
            lon: longitude,
          },
        },
      });
    }

    // Only active donations
    filter.push({
      term: { status: "ACTIVE" },
    });

    const searchBody = {
      query: {
        bool: {
          must: must.length > 0 ? must : [{ match_all: {} }],
          filter,
        },
      },
      sort: [
        ...(latitude && longitude
          ? [
              {
                _geo_distance: {
                  location: {
                    lat: latitude,
                    lon: longitude,
                  },
                  order: "asc",
                  unit: "km",
                },
              },
            ]
          : []),
        { createdAt: { order: "desc" } },
      ],
      from: (page - 1) * limit,
      size: limit,
      _source: ["title", "description", "category", "urgency", "donor"],
    };

    const response = await this.elasticClient.search({
      index: "donations",
      body: searchBody,
    });

    return {
      donations: response.body.hits.hits.map((hit) => ({
        id: hit._id,
        ...hit._source,
        distance: hit.sort?.[0],
      })),
      total: response.body.hits.total.value,
      page,
      limit,
    };
  }
}
```

## 📊 **Real-time Features with WebSocket**

### **WebSocket Gateway**

```typescript
@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  },
})
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<string, string>(); // socketId -> userId

  constructor(private jwtService: JwtService, private prisma: PrismaService) {}

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token;
      const payload = this.jwtService.verify(token);
      const userId = payload.sub;

      this.connectedUsers.set(client.id, userId);

      // Join user-specific room
      client.join(`user_${userId}`);

      // Join role-specific rooms
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
      });

      if (user) {
        client.join(`role_${user.role.toLowerCase()}`);

        // Join location-based rooms for nearby updates
        const addresses = await this.prisma.address.findMany({
          where: { userId },
        });

        addresses.forEach((address) => {
          const locationRoom = this.getLocationRoom(
            address.latitude,
            address.longitude
          );
          client.join(locationRoom);
        });
      }

      console.log(`User ${userId} connected`);
    } catch (error) {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = this.connectedUsers.get(client.id);
    if (userId) {
      this.connectedUsers.delete(client.id);
      console.log(`User ${userId} disconnected`);
    }
  }

  @SubscribeMessage("join_pickup_room")
  handleJoinPickupRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { pickupId: string }
  ) {
    client.join(`pickup_${data.pickupId}`);
  }

  @SubscribeMessage("update_location")
  async handleLocationUpdate(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { latitude: number; longitude: number; pickupId?: string }
  ) {
    const userId = this.connectedUsers.get(client.id);

    if (data.pickupId) {
      // Broadcast to pickup room for real-time tracking
      this.server.to(`pickup_${data.pickupId}`).emit("volunteer_location", {
        volunteerId: userId,
        latitude: data.latitude,
        longitude: data.longitude,
        timestamp: new Date(),
      });
    }
  }

  // Utility methods for broadcasting
  async notifyUser(userId: string, event: string, data: any) {
    this.server.to(`user_${userId}`).emit(event, data);
  }

  async notifyRole(role: string, event: string, data: any) {
    this.server.to(`role_${role.toLowerCase()}`).emit(event, data);
  }

  async notifyLocation(
    latitude: number,
    longitude: number,
    event: string,
    data: any
  ) {
    const locationRoom = this.getLocationRoom(latitude, longitude);
    this.server.to(locationRoom).emit(event, data);
  }

  private getLocationRoom(latitude: number, longitude: number): string {
    // Create location-based rooms using geohashing or grid system
    const latGrid = Math.floor(latitude * 100); // ~1km precision
    const lonGrid = Math.floor(longitude * 100);
    return `location_${latGrid}_${lonGrid}`;
  }
}
```

## 🧪 **Testing Strategy**

### **Unit Tests Example**

```typescript
// auth.service.spec.ts
describe("AuthService", () => {
  let service: AuthService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            user: {
              create: jest.fn(),
              findUnique: jest.fn(),
              update: jest.fn(),
            },
            refreshToken: {
              create: jest.fn(),
            },
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
            verify: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe("register", () => {
    it("should register a new user successfully", async () => {
      const registerDto = {
        email: "test@example.com",
        password: "password123",
        role: UserRole.DONOR,
        userType: UserType.RESTAURANT,
        profile: {
          firstName: "John",
          lastName: "Doe",
        },
        address: {
          street: "123 Main St",
          city: "New York",
          state: "NY",
          country: "USA",
          postalCode: "10001",
          latitude: 40.7128,
          longitude: -74.006,
        },
      };

      const mockUser = {
        id: "1",
        ...registerDto,
        password: "hashedPassword",
      };

      jest.spyOn(prisma.user, "create").mockResolvedValue(mockUser as any);
      jest.spyOn(service, "generateTokens").mockResolvedValue({
        accessToken: "accessToken",
        refreshToken: "refreshToken",
      });

      const result = await service.register(registerDto);

      expect(result).toHaveProperty("user");
      expect(result).toHaveProperty("tokens");
      expect(result.user.password).toBeUndefined();
    });
  });
});
```

### **Integration Tests Example**

```typescript
// donations.e2e-spec.ts
describe("Donations (e2e)", () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = moduleFixture.get<PrismaService>(PrismaService);

    await app.init();
    await prisma.cleanDb();
  });

  it("/donations (POST)", async () => {
    // Create user and get auth token
    const user = await createTestUser(prisma);
    const token = generateTestToken(user.id);

    const donationData = {
      title: "Fresh Vegetables",
      description: "Surplus vegetables from restaurant",
      category: "FRUITS_VEGETABLES",
      quantity: 10,
      unit: "kg",
      addressId: user.addresses[0].id,
      availableFrom: new Date(),
      availableUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };

    return request(app.getHttpServer())
      .post("/donations")
      .set("Authorization", `Bearer ${token}`)
      .send(donationData)
      .expect(201)
      .expect((res) => {
        expect(res.body.title).toBe(donationData.title);
        expect(res.body.status).toBe("ACTIVE");
      });
  });
});
```

## 📈 **Monitoring & Observability**

### **Health Checks**

```typescript
@Controller("health")
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private prisma: PrismaService,
    private redis: RedisService
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.prisma.isHealthy("database"),
      () => this.redis.isHealthy("redis"),
      () => this.checkExternalServices(),
    ]);
  }

  private async checkExternalServices() {
    // Check AWS S3, Firebase, etc.
    const services = ["s3", "firebase", "sendgrid"];
    // Implementation for checking external services
    return { status: "up", services };
  }
}
```

### **Metrics Collection**

```typescript
// metrics.service.ts
@Injectable()
export class MetricsService {
  private readonly httpRequestsTotal = new Counter({
    name: "http_requests_total",
    help: "Total number of HTTP requests",
    labelNames: ["method", "route", "status_code"],
  });

  private readonly donationCreationTime = new Histogram({
    name: "donation_creation_duration_seconds",
    help: "Time spent creating donations",
  });

  recordHttpRequest(method: string, route: string, statusCode: number) {
    this.httpRequestsTotal.inc({ method, route, status_code: statusCode });
  }

  recordDonationCreation(duration: number) {
    this.donationCreationTime.observe(duration);
  }
}
```

## 🔧 **Configuration Management**

### **Configuration Schema**

```typescript
// config/configuration.ts
export default () => ({
  port: parseInt(process.env.PORT, 10) || 3000,
  database: {
    url: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === "production",
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "15m",
    refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
  },
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    s3Bucket: process.env.AWS_S3_BUCKET,
    region: process.env.AWS_REGION || "us-west-2",
    cloudFrontUrl: process.env.AWS_CLOUDFRONT_URL,
  },
  redis: {
    url: process.env.REDIS_URL || "redis://localhost:6379",
  },
  email: {
    service: process.env.EMAIL_SERVICE || "sendgrid",
    apiKey: process.env.SENDGRID_API_KEY,
    from: process.env.EMAIL_FROM || "noreply@foodshare.app",
  },
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  },
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10485760,
    allowedImageTypes: process.env.ALLOWED_IMAGE_TYPES?.split(",") || [
      "image/jpeg",
      "image/png",
      "image/webp",
    ],
  },
});
```

## 🚀 **Production Deployment Checklist**

### **Pre-deployment Checklist**

- [ ] Environment variables configured
- [ ] Database migrations applied
- [ ] SSL certificates installed
- [ ] CDN configured for static assets
- [ ] Load balancer configured
- [ ] Monitoring and logging set up
- [ ] Backup strategy implemented
- [ ] Rate limiting configured
- [ ] Security headers implemented
- [ ] CORS policy configured
- [ ] Health checks implemented
- [ ] Performance testing completed

### **Kubernetes Deployment Example**

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: foodshare-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: foodshare-api
  template:
    metadata:
      labels:
        app: foodshare-api
    spec:
      containers:
        - name: api
          image: foodshare/api:latest
          ports:
            - containerPort: 3000
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: foodshare-secrets
                  key: database-url
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: foodshare-secrets
                  key: jwt-secret
          resources:
            requests:
              memory: "256Mi"
              cpu: "250m"
            limits:
              memory: "512Mi"
              cpu: "500m"
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 5
            periodSeconds: 5
```

This comprehensive backend design provides a scalable, secure, and maintainable foundation for your FoodShare Network application. The architecture follows modern best practices and includes everything needed for production deployment.CATE TABLE ${tables} CASCADE;`);
} catch (error) {
console.log({ error });
}
}
}

````

### **Auth Service**
```typescript
@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const hashedPassword = await bcrypt.hash(registerDto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        ...registerDto,
        password: hashedPassword,
        profile: {
          create: registerDto.profile,
        },
        addresses: {
          create: registerDto.address,
        },
      },
      include: {
        profile: true,
        addresses: true,
      },
    });

    const tokens = await this.generateTokens(user.id);

    // Send verification email
    await this.sendVerificationEmail(user.email);

    return {
      user: this.excludePassword(user),
      tokens,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const user = await this.validateUser(loginDto.email, loginDto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user.id, loginDto.deviceInfo);

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      user: this.excludePassword(user),
      tokens,
    };
  }

  async generateTokens(userId: string, deviceInfo?: any) {
    const payload = { sub: userId };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '15m',
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    // Store refresh token
    await this.prisma.refreshToken.create({
      data: {
        userId,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        deviceInfo,
      },
    });

    return { accessToken, refreshToken };
  }
}
````

### **Donation Service**

```typescript
@Injectable()
export class DonationService {
  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
    private searchService: SearchService
  ) {}

  async createDonation(userId: string, createDto: CreateDonationDto) {
    const donation = await this.prisma.donation.create({
      data: {
        ...createDto,
        donorId: userId,
        publishedAt: new Date(),
        images: {
          create: createDto.images?.map((url, index) => ({
            imageUrl: url,
            order: index,
          })),
        },
      },
      include: {
        images: true,
        address: true,
        donor: {
          include: {
            profile: true,
          },
        },
      },
    });

    // Index for search
    await this.searchService.indexDonation(donation);

    // Notify nearby charities
    await this.notifyNearbyCharities(donation);

    return donation;
  }

  private async notifyNearbyCharities(donation: any) {
    const nearbyCharities = await this.prisma.user.findMany({
      where: {
        role: "CHARITY",
        isActive: true,
        addresses: {
          some: {
            // Calculate distance using PostGIS or similar
          },
        },
      },
      include: {
        notificationSettings: true,
      },
    });

    for (const charity of nearbyCharities) {
      if (charity.notificationSettings?.newDonations) {
        await this.notificationService.sendNotification({
          userId: charity.id,
          type: "NEW_DONATION",
          title: "New Donation Available",
          message: `${donation.title} is available for pickup`,
          data: { donationId: donation.id },
        });
      }
    }
  }

  async findNearbyDonations(
    latitude: number,
    longitude: number,
    radius: number = 10,
    filters: DonationFiltersDto = {}
  ) {
    const whereClause = {
      status: "ACTIVE",
      availableUntil: {
        gt: new Date(),
      },
      ...(filters.category && { category: { in: filters.category } }),
      ...(filters.urgency && { urgency: { in: filters.urgency } }),
    };

    // Use raw SQL for geospatial queries
    const donations = await this.prisma.$queryRaw`
      SELECT d.*,
             (6371 * acos(cos(radians(${latitude})) * cos(radians(a.latitude))
             * cos(radians(a.longitude) - radians(${longitude}))
             + sin(radians(${latitude})) * sin(radians(a.latitude)))) AS distance
      FROM donations d
      INNER JOIN addresses a ON d.address_id = a.id
      WHERE d.status = 'ACTIVE'
        AND d.available_until > NOW()
      HAVING distance < ${radius}
      ORDER BY distance ASC
      LIMIT ${filters.limit || 20}
      OFFSET ${(filters.page - 1) * (filters.limit || 20)}
    `;

    return donations;
  }
}
```

### **Notification Service**

```typescript
@Injectable()
export class NotificationService {
  constructor(
    private prisma: PrismaService,
    private pushService: PushNotificationService,
    private emailService: EmailService,
    @InjectQueue("notification") private notificationQueue: Queue
  ) {}

  async sendNotification(notificationData: CreateNotificationDto) {
    // Create notification record
    const notification = await this.prisma.notification.create({
      data: notificationData,
    });

    // Get user's notification settings
    const userSettings = await this.prisma.notificationSettings.findUnique({
      where: { userId: notificationData.userId },
    });

    // Queue different notification methods
    if (userSettings?.pushEnabled) {
      await this.notificationQueue.add("push", {
        notificationId: notification.id,
        userId: notificationData.userId,
      });
    }

    if (userSettings?.emailEnabled) {
      await this.notificationQueue.add("email", {
        notificationId: notification.id,
        userId: notificationData.userId,
      });
    }

    return notification;
  }

  @Process("push")
  async sendPushNotification(job: Job) {
    const { notificationId, userId } = job.data;

    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    const userSettings = await this.prisma.notificationSettings.findUnique({
      where: { userId },
    });

    if (userSettings?.pushTokens?.length > 0) {
      await this.pushService.sendToTokens(userSettings.pushTokens, {
        title: notification.title,
        body: notification.message,
        data: notification.data,
      });

      // Update notification as pushed
      await this.prisma.notification.update({
        where: { id: notificationId },
        data: { isPushed: true },
      });
    }
  }
}
```

## 🔐 **Security Implementation**

### **JWT Strategy**

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private prisma: PrismaService,
    private configService: ConfigService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get("JWT_SECRET"),
    });
  }

  async validate(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        profile: true,
        addresses: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException();
    }

    return user;
  }
}
```

### **Role-based Guards**

```typescript
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
      "roles",
      [context.getHandler(), context.getClass()]
    );

    if (!requiredRoles) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.some((role) => user.role === role);
  }
}
```

### **Rate Limiting**

```typescript
@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60,
      limit: 10,
    }),
  ],
})
export class AppModule {}
```

## 📊 **Database Optimization & Indexing**

### **Index Strategy**

```sql
-- User indexes
CREATE INDEX CONCURRENTLY idx_users_email ON users(email);
CREATE INDEX CONCURRENTLY idx_users_phone ON users(phone);
CREATE INDEX CONCURRENTLY idx_users_role_active ON users(role, is_active);
CREATE INDEX CONCURRENTLY idx_users_verification_status ON users(verification_status);

-- Donation indexes
CREATE INDEX CONCURRENTLY idx_donations_status_active ON donations(status) WHERE status = 'ACTIVE';
CREATE INDEX CONCURRENTLY idx_donations_category ON donations(category);
CREATE INDEX CONCURRENTLY idx_donations_expiry ON donations(expiry_date);
CREATE INDEX CONCURRENTLY idx_donations_location ON donations(address_id);
CREATE INDEX CONCURRENTLY idx_donations_created_desc ON donations(created_at DESC);

-- Geospatial indexes
CREATE INDEX CONCURRENTLY idx_addresses_location ON addresses USING GIST(ST_Point(longitude, latitude));

-- Claim indexes
CREATE INDEX CONCURRENTLY idx_claims_status ON claims(status);
CREATE INDEX CONCURRENTLY idx_claims_donation ON claims(donation_id);
CREATE INDEX CONCURRENTLY idx_claims_claimant ON claims(claimant_id);
CREATE INDEX CONCURRENTLY idx_claims_scheduled_pickup ON claims(scheduled_pickup_time);

-- Notification indexes
CREATE INDEX CONCURRENTLY idx_notifications_user_unread ON notifications(user_id, is_read) WHERE is_read = false;
CREATE INDEX CONCURRENTLY idx_notifications_created_desc ON notifications(created_at DESC);

-- Full-text search indexes
CREATE INDEX CONCURRENTLY idx_donations_search ON donations USING GIN(to_tsvector('english', title || ' ' || COALESCE(description, '')));
```

### **Database Performance Tuning**

```sql
-- PostgreSQL configuration for optimal performance
-- postgresql.conf settings:

shared_buffers = 256MB                    # 25% of RAM
effective_cache_size = 1GB                # 75% of RAM
work_mem = 4MB                           # For sorting and hashing
maintenance_work_mem = 64MB              # For maintenance operations
checkpoint_completion_target = 0.9       # Spread out checkpoint writes
wal_buffers = 16MB                       # Write-ahead log buffers
default_statistics_target = 100          # ANALYZE statistics
random_page_cost = 1.1                   # SSD optimization
effective_io_concurrency = 200           # SSD optimization
```

## 🚀 **Deployment Configuration**

### **Docker Configuration**

#### **Dockerfile**

```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
RUN
```
