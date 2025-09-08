# FoodShare Network API Testing Guide

## Overview
This guide provides comprehensive instructions for testing the FoodShare Network API endpoints, including authentication, user management, donations, claims, admin operations, and more.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Environment Setup](#environment-setup)
3. [Authentication Testing](#authentication-testing)
4. [User Management Testing](#user-management-testing)
5. [Donation Management Testing](#donation-management-testing)
6. [Claim Management Testing](#claim-management-testing)
7. [Admin Operations Testing](#admin-operations-testing)
8. [Security Testing](#security-testing)
9. [Performance Testing](#performance-testing)
10. [Error Handling Testing](#error-handling-testing)
11. [Integration Testing](#integration-testing)
12. [Troubleshooting](#troubleshooting)

## Prerequisites

### 1. System Requirements
- Node.js 18+ installed
- PostgreSQL database running
- Redis server running (if used)
- File storage configured (AWS S3 or local)
- Email service configured (SMTP)

### 2. API Server
- FoodShare Network API server running on port 5500
- Database migrations applied
- Test data seeded (optional)

### 3. Testing Tools
- Postman (recommended)
- curl (command line)
- Custom test scripts
- API testing frameworks

## Environment Setup

### 1. Server Configuration
```bash
# Environment variables
DATABASE_URL=postgresql://user:password@localhost:5432/foodshare
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1h
REFRESH_TOKEN_SECRET=your_refresh_secret
REFRESH_TOKEN_EXPIRES_IN=7d
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_password
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=your_bucket_name
```

### 2. Database Setup
```bash
# Run migrations
npm run migration:run

# Seed test data
npm run seed:run

# Start server
npm run start:dev
```

### 3. Postman Setup
1. Import the Postman collection
2. Import the environment file
3. Configure environment variables
4. Set up authentication

## Authentication Testing

### 1. User Registration
**Endpoint**: `POST /api/v1/auth/register`

**Test Cases**:
- Valid user registration
- Duplicate email registration
- Invalid email format
- Missing required fields
- Invalid role/userType combinations

**Example Request**:
```json
{
  "email": "test@example.com",
  "password": "password123",
  "role": "DONOR",
  "userType": "INDIVIDUAL",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

**Expected Response**:
```json
{
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "email": "test@example.com",
      "role": "DONOR",
      "userType": "INDIVIDUAL"
    },
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

### 2. User Login
**Endpoint**: `POST /api/v1/auth/login`

**Test Cases**:
- Valid credentials
- Invalid email
- Invalid password
- Inactive user
- Suspended user

**Example Request**:
```json
{
  "email": "test@example.com",
  "password": "password123"
}
```

### 3. Token Refresh
**Endpoint**: `POST /api/v1/auth/refresh`

**Test Cases**:
- Valid refresh token
- Expired refresh token
- Invalid refresh token
- Revoked refresh token

### 4. Password Reset
**Endpoint**: `POST /api/v1/auth/forgot-password`

**Test Cases**:
- Valid email
- Invalid email
- Non-existent email
- Rate limiting

## User Management Testing

### 1. Profile Management
**Endpoints**:
- `GET /api/v1/users/profile` - Get user profile
- `PUT /api/v1/users/profile` - Update user profile

**Test Cases**:
- Get profile with valid token
- Update profile with valid data
- Update profile with invalid data
- Access profile without authentication
- Access profile with invalid token

### 2. Address Management
**Endpoints**:
- `GET /api/v1/users/addresses` - Get user addresses
- `POST /api/v1/users/addresses` - Add address
- `PUT /api/v1/users/addresses/:id` - Update address
- `DELETE /api/v1/users/addresses/:id` - Delete address

**Test Cases**:
- Add valid address
- Add invalid address data
- Update existing address
- Delete address
- Access addresses without authentication

### 3. Role Management
**Endpoints**:
- `GET /api/v1/users/roles/available` - Get available roles
- `PUT /api/v1/users/roles/change` - Change user role

**Test Cases**:
- Get available roles
- Change to valid role
- Change to invalid role
- Change role without permission

### 4. Social Features
**Endpoints**:
- `POST /api/v1/users/follow/:userId` - Follow user
- `DELETE /api/v1/users/follow/:userId` - Unfollow user
- `GET /api/v1/users/followers` - Get followers
- `GET /api/v1/users/following` - Get following

**Test Cases**:
- Follow valid user
- Follow non-existent user
- Follow self
- Unfollow user
- Get followers/following lists

## Donation Management Testing

### 1. Donation Creation
**Endpoint**: `POST /api/v1/donations`

**Test Cases**:
- Create valid donation
- Create donation with invalid data
- Create donation without authentication
- Create donation with invalid address
- Create donation with invalid category

**Example Request**:
```json
{
  "title": "Fresh Organic Apples",
  "description": "Fresh organic apples from local farm",
  "category": "FRUITS_VEGETABLES",
  "subcategory": "Apples",
  "quantity": 10,
  "unit": "kg",
  "estimatedServings": 20,
  "expiryDate": "2024-12-31T23:59:59.000Z",
  "freshness": "fresh",
  "allergens": [],
  "dietaryInfo": ["organic", "fresh"],
  "addressId": "address_id",
  "pickupInstructions": "Available at front desk",
  "availableFrom": "2024-01-15T08:00:00.000Z",
  "availableUntil": "2024-01-16T18:00:00.000Z",
  "urgency": "MEDIUM",
  "isPublic": true,
  "requiresTransport": false,
  "requiresRefrigeration": false,
  "isFree": true,
  "targetRecipients": ["individuals", "ngos", "charities"]
}
```

### 2. Donation Retrieval
**Endpoints**:
- `GET /api/v1/donations` - Get all donations
- `GET /api/v1/donations/:id` - Get donation by ID
- `GET /api/v1/donations/my-donations` - Get user's donations

**Test Cases**:
- Get donations with filters
- Get donations with pagination
- Get donations with location search
- Get non-existent donation
- Get user's donations without authentication

### 3. Donation Search
**Endpoint**: `GET /api/v1/donations/search`

**Test Cases**:
- Search by text query
- Search by category
- Search by location
- Search with multiple filters
- Search with invalid parameters

### 4. Donation Updates
**Endpoints**:
- `PUT /api/v1/donations/:id` - Update donation
- `DELETE /api/v1/donations/:id` - Delete donation

**Test Cases**:
- Update own donation
- Update other user's donation
- Update non-existent donation
- Delete own donation
- Delete other user's donation

### 5. Image Uploads
**Endpoint**: `POST /api/v1/donations/:id/upload-images`

**Test Cases**:
- Upload valid images
- Upload invalid file types
- Upload oversized files
- Upload to non-existent donation
- Upload without authentication

## Claim Management Testing

### 1. Claim Creation
**Endpoint**: `POST /api/v1/claims`

**Test Cases**:
- Create valid claim
- Create claim for non-existent donation
- Create claim for own donation
- Create claim without authentication
- Create claim with invalid data

**Example Request**:
```json
{
  "donationId": "donation_id",
  "requestedQuantity": 5,
  "preferredPickupTime": "2024-01-16T14:00:00.000Z",
  "requirements": "Need assistance with transport",
  "notes": "Family of 4, very grateful for this donation"
}
```

### 2. Claim Management
**Endpoints**:
- `GET /api/v1/claims` - Get user claims
- `GET /api/v1/claims/:id` - Get claim by ID
- `PUT /api/v1/claims/:id/confirm` - Confirm claim
- `PUT /api/v1/claims/:id/cancel` - Cancel claim
- `PUT /api/v1/claims/:id/complete` - Complete claim

**Test Cases**:
- Get user's claims
- Confirm claim as donor
- Confirm claim as non-donor
- Cancel claim as claimant
- Cancel claim as non-claimant
- Complete claim

### 3. Claim Analytics
**Endpoint**: `GET /api/v1/claims/stats`

**Test Cases**:
- Get claim statistics
- Get statistics with date filters
- Get statistics without authentication

## Admin Operations Testing

### 1. Dashboard Access
**Endpoint**: `GET /api/v1/admin/dashboard`

**Test Cases**:
- Access dashboard as admin
- Access dashboard as regular user
- Access dashboard without authentication
- Access dashboard with invalid token

### 2. User Management
**Endpoints**:
- `GET /api/v1/admin/users` - Get user management data
- `PUT /api/v1/admin/users/:id/status` - Update user status
- `DELETE /api/v1/admin/users/:id` - Delete user

**Test Cases**:
- Get users with filters
- Suspend user
- Activate user
- Delete user
- Access as non-admin

### 3. System Analytics
**Endpoints**:
- `GET /api/v1/admin/analytics` - Get analytics
- `GET /api/v1/admin/analytics/users` - Get user analytics
- `GET /api/v1/admin/analytics/donations` - Get donation analytics

**Test Cases**:
- Get comprehensive analytics
- Get analytics with date filters
- Get analytics without admin access

### 4. Report Management
**Endpoints**:
- `GET /api/v1/admin/reports` - Get reports
- `PUT /api/v1/admin/reports/:id` - Update report status
- `POST /api/v1/admin/notifications/broadcast` - Broadcast notification

**Test Cases**:
- Get reports with filters
- Resolve reports
- Dismiss reports
- Broadcast notifications
- Access as non-admin

## Security Testing

### 1. Authentication Security
**Test Cases**:
- Test with expired tokens
- Test with malformed tokens
- Test with revoked tokens
- Test token refresh security
- Test password reset security

### 2. Authorization Security
**Test Cases**:
- Test admin-only endpoints with regular users
- Test user resource ownership
- Test cross-user data access
- Test role-based permissions
- Test API key security

### 3. Input Validation Security
**Test Cases**:
- Test SQL injection attempts
- Test XSS attempts
- Test file upload security
- Test input sanitization
- Test rate limiting

### 4. Data Security
**Test Cases**:
- Test data encryption
- Test sensitive data exposure
- Test file access security
- Test database security
- Test API security headers

## Performance Testing

### 1. Load Testing
**Test Cases**:
- Test with 100 concurrent users
- Test with 1000 concurrent users
- Test with large datasets
- Test with complex queries
- Test with file uploads

### 2. Stress Testing
**Test Cases**:
- Test system limits
- Test memory usage
- Test database performance
- Test file storage limits
- Test API rate limits

### 3. Endurance Testing
**Test Cases**:
- Test long-running operations
- Test memory leaks
- Test resource cleanup
- Test session management
- Test database connections

## Error Handling Testing

### 1. HTTP Status Codes
**Test Cases**:
- Test 400 Bad Request responses
- Test 401 Unauthorized responses
- Test 403 Forbidden responses
- Test 404 Not Found responses
- Test 500 Internal Server Error responses

### 2. Error Messages
**Test Cases**:
- Test validation error messages
- Test authentication error messages
- Test authorization error messages
- Test system error messages
- Test error message consistency

### 3. Error Recovery
**Test Cases**:
- Test retry mechanisms
- Test fallback behaviors
- Test error logging
- Test error reporting
- Test error monitoring

## Integration Testing

### 1. End-to-End Flows
**Test Cases**:
- Complete user registration to donation creation
- Complete claim lifecycle
- Complete admin user management flow
- Complete notification delivery flow
- Complete file upload and access flow

### 2. Cross-Module Testing
**Test Cases**:
- User-donation interactions
- Donation-claim interactions
- Rating-donation interactions
- Notification-user interactions
- Analytics-data interactions

### 3. External Service Testing
**Test Cases**:
- Email service integration
- Push notification service
- File storage service
- Analytics service
- Payment service (if applicable)

## Troubleshooting

### 1. Common Issues
**Authentication Errors**:
- Check JWT token validity
- Verify token expiration
- Check refresh token status
- Verify user account status

**Permission Errors**:
- Verify user roles
- Check endpoint permissions
- Verify resource ownership
- Check admin access

**Validation Errors**:
- Check request body format
- Verify required fields
- Check data types
- Verify field constraints

**Database Errors**:
- Check database connection
- Verify table existence
- Check data integrity
- Verify foreign key constraints

### 2. Debug Tips
**Enable Debug Logging**:
```bash
# Set debug environment variable
DEBUG=* npm run start:dev
```

**Check Server Logs**:
```bash
# View server logs
tail -f logs/app.log
```

**Verify Environment Variables**:
```bash
# Check environment variables
env | grep -E "(DATABASE|JWT|SMTP|AWS)"
```

**Test with Minimal Data**:
- Start with simple requests
- Use known good data
- Test one endpoint at a time
- Verify basic functionality first

### 3. Support Resources
**API Documentation**:
- Check endpoint documentation
- Review request/response examples
- Check error code meanings
- Verify parameter requirements

**Error Messages**:
- Read error messages carefully
- Check error details
- Look for validation errors
- Check system error logs

**Test Data**:
- Use provided test data
- Verify test data format
- Check test data validity
- Use realistic test scenarios

**Development Team**:
- Contact for technical issues
- Report bugs and issues
- Request new features
- Get implementation help

## Test Automation

### 1. Automated Test Scripts
**Node.js Test Script**:
```bash
# Run the provided test script
node api-docs/test-script.js
```

**Postman Newman**:
```bash
# Run Postman collection
newman run api-docs/postman-collections/FoodShare-Network-API.postman_collection.json -e api-docs/postman-collections/FoodShare-Network-Environment.postman_environment.json
```

**Jest Tests**:
```bash
# Run Jest test suite
npm test
```

### 2. Continuous Integration
**GitHub Actions**:
```yaml
name: API Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm install
      - name: Run tests
        run: npm test
```

### 3. Test Reporting
**Test Results**:
- View test results in console
- Check test result files
- Review test coverage
- Analyze test performance

**Test Metrics**:
- Test pass/fail rates
- Test execution time
- Test coverage percentage
- Test reliability metrics

## Best Practices

### 1. Test Organization
- Group related tests
- Use descriptive test names
- Maintain test data consistency
- Keep tests independent

### 2. Test Data Management
- Use realistic test data
- Clean up test data
- Use consistent data formats
- Test with different data scenarios

### 3. Test Execution
- Run tests in isolation
- Test both success and failure cases
- Test edge cases
- Test security measures

### 4. Test Maintenance
- Keep tests updated
- Remove obsolete tests
- Add new test cases
- Monitor test performance

### 5. Test Documentation
- Document test scenarios
- Explain test purposes
- Provide test examples
- Keep documentation current
