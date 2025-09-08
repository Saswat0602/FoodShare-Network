# Test Data Documentation

## Overview
This directory contains comprehensive test data for testing all API endpoints in the FoodShare Network system.

## Test Data Files

### 1. users.json
Contains test users with different roles and user types:
- **Admin User**: System administrator with full access
- **Donor Users**: Individual and restaurant donors
- **Recipient Users**: Individual and NGO recipients
- **Volunteer User**: User who can help with pickups
- **Both User**: User who can both donate and receive
- **Organization Users**: Various organization types (charity, grocery store, hospital)

### 2. donations.json
Contains test donations with different categories and scenarios:
- **Fresh Fruits**: Organic apples with good condition
- **Bakery Items**: Day-old bread and pastries
- **Dairy Products**: Fresh milk and yogurt requiring refrigeration
- **Prepared Meals**: Hot meals for immediate consumption
- **Packaged Foods**: Canned goods with long shelf life
- **Frozen Foods**: Frozen vegetables requiring cold storage
- **Paid Donation**: Premium organic vegetables with small fee

### 3. claims.json
Contains test claims with different scenarios:
- **Full Claim**: Complete claim for full donation
- **Partial Claim**: Claim for portion of donation
- **Urgent Claim**: Emergency claim with immediate need
- **NGO Claim**: Organization claim for distribution
- **Claim Updates**: Confirmation, cancellation, and completion data
- **Pickup Logs**: Verification logs for pickup completion

## Test Scenarios

### Authentication Flow
1. **Register New User**: Create user with different roles
2. **Login**: Authenticate with email/password
3. **Google OAuth**: Test Google authentication (if available)
4. **Token Refresh**: Test token refresh mechanism
5. **Password Reset**: Test forgot/reset password flow
6. **Logout**: Test logout and token invalidation

### User Management
1. **Profile Management**: Create, read, update user profiles
2. **Address Management**: Add, update, delete user addresses
3. **Role Changes**: Test role switching functionality
4. **Social Features**: Test follow/unfollow functionality
5. **Preferences**: Test notification and privacy preferences
6. **Analytics**: Test user analytics and statistics

### Donation Management
1. **Create Donations**: Test donation creation with different categories
2. **Search & Filter**: Test advanced search and filtering
3. **Location Search**: Test location-based donation search
4. **Smart Matching**: Test smart matching algorithm
5. **Image Uploads**: Test donation image uploads
6. **Status Management**: Test donation status changes

### Claim Management
1. **Create Claims**: Test claim creation for donations
2. **Claim Confirmation**: Test donor confirmation of claims
3. **Claim Completion**: Test claim completion flow
4. **Pickup Scheduling**: Test pickup time scheduling
5. **Pickup Verification**: Test pickup completion verification
6. **Claim Analytics**: Test claim statistics and trends

### Admin Operations
1. **User Management**: Test user suspension, activation, deletion
2. **System Analytics**: Test comprehensive analytics
3. **Report Management**: Test report resolution and management
4. **System Settings**: Test system configuration updates
5. **Data Export**: Test data export functionality
6. **Bulk Operations**: Test bulk user actions

### Rating System
1. **Create Ratings**: Test rating creation for donations/users
2. **Rating Management**: Test rating updates and deletions
3. **Rating Analytics**: Test rating statistics
4. **Rating Moderation**: Test rating flagging and moderation

### Notification System
1. **Notification Settings**: Test notification preferences
2. **Push Tokens**: Test push notification token management
3. **Notification History**: Test notification retrieval
4. **System Broadcasts**: Test admin notification broadcasting

### File Management
1. **File Uploads**: Test file uploads with different formats
2. **Image Processing**: Test image upload and processing
3. **Document Uploads**: Test document uploads
4. **File Access**: Test file access and presigned URLs

### Analytics & Reporting
1. **Personal Analytics**: Test user-specific analytics
2. **Community Analytics**: Test community-wide analytics
3. **Performance Metrics**: Test system performance metrics
4. **Report Generation**: Test custom report generation

### Gamification
1. **Achievements**: Test achievement unlocking
2. **Badges**: Test badge awarding
3. **Points System**: Test points earning and spending
4. **Streaks**: Test streak tracking
5. **Leaderboards**: Test leaderboard functionality

### Matching System
1. **Smart Matching**: Test intelligent matching algorithm
2. **Preferences**: Test matching preferences
3. **Availability Alerts**: Test availability notifications
4. **Match Feedback**: Test match feedback system

## Test Data Usage

### 1. Import Test Users
```bash
# Use the test users from users.json to create accounts
# Each user has different roles and permissions
```

### 2. Create Test Donations
```bash
# Use the test donations from donations.json
# Test different categories, urgency levels, and scenarios
```

### 3. Test Claims Flow
```bash
# Use the test claims from claims.json
# Test the complete claim lifecycle
```

### 4. Admin Testing
```bash
# Use admin user credentials to test admin endpoints
# Test user management, analytics, and system operations
```

## Security Testing

### 1. Authentication Testing
- Test with invalid credentials
- Test with expired tokens
- Test with malformed tokens
- Test role-based access control

### 2. Authorization Testing
- Test admin-only endpoints with regular users
- Test user resource ownership validation
- Test cross-user data access prevention

### 3. Input Validation Testing
- Test with invalid data types
- Test with missing required fields
- Test with oversized data
- Test with malicious input

### 4. Rate Limiting Testing
- Test API rate limits
- Test different user role limits
- Test burst vs sustained requests

## Performance Testing

### 1. Load Testing
- Test with multiple concurrent users
- Test with large datasets
- Test with complex queries
- Test with file uploads

### 2. Stress Testing
- Test system limits
- Test memory usage
- Test database performance
- Test file storage limits

### 3. Endurance Testing
- Test long-running operations
- Test memory leaks
- Test resource cleanup
- Test session management

## Error Handling Testing

### 1. HTTP Status Codes
- Test 400 Bad Request responses
- Test 401 Unauthorized responses
- Test 403 Forbidden responses
- Test 404 Not Found responses
- Test 500 Internal Server Error responses

### 2. Error Messages
- Test validation error messages
- Test authentication error messages
- Test authorization error messages
- Test system error messages

### 3. Error Recovery
- Test retry mechanisms
- Test fallback behaviors
- Test error logging
- Test error reporting

## Integration Testing

### 1. End-to-End Flows
- Test complete user registration to donation creation
- Test complete claim lifecycle
- Test admin user management flow
- Test notification delivery flow

### 2. Cross-Module Testing
- Test user-donation interactions
- Test donation-claim interactions
- Test rating-donation interactions
- Test notification-user interactions

### 3. External Service Testing
- Test email service integration
- Test push notification service
- Test file storage service
- Test analytics service

## Test Environment Setup

### 1. Prerequisites
- Node.js and npm installed
- PostgreSQL database running
- Redis server running (if used)
- File storage configured
- Email service configured

### 2. Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/foodshare

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_SECRET=your_refresh_secret
REFRESH_TOKEN_EXPIRES_IN=7d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_password

# File Storage
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your_bucket_name

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### 3. Database Setup
```bash
# Run migrations
npm run migration:run

# Seed test data
npm run seed:run
```

### 4. Start Server
```bash
# Development mode
npm run start:dev

# Production mode
npm run start:prod
```

## Test Execution

### 1. Manual Testing
- Use Postman collection for manual testing
- Test each endpoint individually
- Verify responses and error handling
- Test different user roles and permissions

### 2. Automated Testing
- Run unit tests: `npm test`
- Run integration tests: `npm run test:integration`
- Run e2e tests: `npm run test:e2e`
- Run load tests: `npm run test:load`

### 3. API Testing Tools
- **Postman**: Import collection and environment
- **Newman**: Run Postman collections from command line
- **Jest**: Run automated test suites
- **Supertest**: Test HTTP endpoints programmatically

## Test Results

### 1. Test Coverage
- Aim for 90%+ code coverage
- Test all critical user flows
- Test all error scenarios
- Test all security measures

### 2. Performance Benchmarks
- API response time < 200ms
- Database query time < 100ms
- File upload time < 5s for 10MB
- System uptime > 99.9%

### 3. Security Validation
- All endpoints properly authenticated
- All admin endpoints properly authorized
- All user data properly protected
- All file uploads properly validated

## Troubleshooting

### 1. Common Issues
- **Authentication Errors**: Check JWT token validity
- **Permission Errors**: Verify user roles and permissions
- **Validation Errors**: Check request body format
- **Database Errors**: Check database connection and queries

### 2. Debug Tips
- Enable debug logging
- Check server logs for errors
- Verify environment variables
- Test with minimal data first

### 3. Support
- Check API documentation
- Review error messages
- Test with known good data
- Contact development team for issues
