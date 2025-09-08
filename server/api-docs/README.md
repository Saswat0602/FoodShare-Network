# FoodShare Network API Documentation

## Overview
This directory contains comprehensive API documentation for the FoodShare Network backend service running on port 5500.

## Base URL
```
http://localhost:5500/api/v1
```

## Authentication
The API uses JWT (JSON Web Token) authentication. Include the token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## API Modules

### 1. Authentication (`/auth`)
- User registration and login
- Google OAuth integration
- Password reset functionality
- Token refresh and management

### 2. Users (`/users`)
- User profile management
- Address management
- Social features (follow/unfollow)
- User analytics and statistics
- Role management

### 3. Donations (`/donations`)
- Create and manage food donations
- Search and filter donations
- Image uploads for donations
- Smart matching system

### 4. Claims (`/claims`)
- Create and manage donation claims
- Claim confirmation and completion
- Claim timeline tracking

### 5. Admin (`/admin`)
- User management
- System analytics
- Report management
- System settings
- Bulk operations

### 6. Ratings (`/ratings`)
- Rate donations and users
- Rating statistics
- Rating moderation

### 7. Notifications (`/notifications`)
- User notifications
- Notification settings
- Push notification tokens

### 8. Pickups (`/pickups`)
- Pickup assignment management
- Pickup verification
- Route tracking

### 9. Search (`/search`)
- Advanced search functionality
- Saved searches
- Search analytics

### 10. Analytics (`/analytics`)
- Platform analytics
- Personal analytics
- Community analytics
- Performance metrics

### 11. Gamification (`/gamification`)
- Achievements and badges
- Points system
- Streaks and leaderboards
- Challenges

### 12. Matching (`/matching`)
- Smart matching algorithm
- Matching preferences
- Availability alerts
- Match feedback

### 13. Reports (`/reports`)
- User reporting system
- Report management
- Report analytics

### 14. Verification (`/verification`)
- Document verification
- Verification status tracking
- Admin verification management

### 15. Uploads (`/uploads`)
- File upload management
- Image and document uploads
- File access control

## User Roles

### 1. DONOR
- Can create and manage donations
- Can confirm claims
- Can rate recipients

### 2. RECIPIENT
- Can claim donations
- Can rate donors
- Can manage preferences

### 3. VOLUNTEER
- Can accept pickup assignments
- Can complete pickups
- Can track routes

### 4. ADMIN
- Full system access
- User management
- Analytics and reports
- System configuration

### 5. BOTH
- Can act as both donor and recipient
- Full feature access

## User Types

### Individual Users
- INDIVIDUAL
- SOCIAL_WORKER

### Organizations
- RESTAURANT
- HOTEL
- GROCERY_STORE
- FOOD_MANUFACTURER
- CATERING_SERVICE
- CHARITY_ORGANIZATION
- NGO
- COMMUNITY_CENTER
- FOOD_BANK
- VOLUNTEER_ORGANIZATION
- RELIGIOUS_ORGANIZATION
- SCHOOL_UNIVERSITY
- HOSPITAL_CLINIC
- CORPORATE_OFFICE

## Testing

### Postman Collections
- Complete Postman collection with all endpoints
- Pre-configured environment variables
- Test data and examples

### Test Data
- Sample users with different roles
- Sample donations and claims
- Test scenarios for all endpoints

## Security Features

### Authentication
- JWT token-based authentication
- Refresh token mechanism
- Google OAuth integration
- Password reset with email verification

### Authorization
- Role-based access control
- Admin-only endpoints
- User resource ownership validation

### Validation
- Input validation with class-validator
- File upload validation
- Rate limiting
- CORS configuration

### Data Protection
- Soft delete functionality
- Audit logging
- Activity tracking
- API usage monitoring

## Error Handling

### Standard Error Responses
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request",
  "details": [
    {
      "field": "email",
      "message": "Email must be a valid email address"
    }
  ]
}
```

### Common HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

## Rate Limiting
- API calls are rate-limited per user
- Different limits for different user roles
- Admin users have higher limits

## File Uploads
- Maximum file size: 20MB
- Supported formats: JPG, PNG, PDF, DOC, DOCX
- Images are automatically resized and optimized
- Files are stored securely with access control

## Real-time Features
- WebSocket support for real-time notifications
- Live activity tracking
- Real-time analytics updates

## Documentation Structure
```
api-docs/
├── README.md (this file)
├── auth/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── users/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── donations/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── claims/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── admin/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── ratings/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── notifications/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── pickups/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── search/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── analytics/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── gamification/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── matching/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── reports/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── verification/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── uploads/
│   ├── endpoints.md
│   ├── examples.md
│   └── test-data.json
├── postman-collections/
│   ├── FoodShare-Network-API.postman_collection.json
│   ├── FoodShare-Network-Environment.postman_environment.json
│   └── README.md
└── test-data/
    ├── users.json
    ├── donations.json
    ├── claims.json
    └── README.md
```

## Getting Started

1. **Import Postman Collection**
   - Import the collection from `postman-collections/`
   - Set up the environment variables
   - Start testing with the provided test data

2. **Authentication Flow**
   - Register a new user or use existing test accounts
   - Login to get JWT token
   - Use token for authenticated requests

3. **Test Different User Roles**
   - Use different test accounts for different roles
   - Test role-specific functionality
   - Verify authorization controls

4. **Explore Features**
   - Create donations and claims
   - Test the matching system
   - Explore analytics and reporting
   - Test file uploads

## Support
For API support and questions, please refer to the individual module documentation or contact the development team.
