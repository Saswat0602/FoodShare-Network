# Postman Collections for FoodShare Network API

## Overview
This directory contains comprehensive Postman collections for testing the FoodShare Network API endpoints.

## Files

### 1. FoodShare-Network-API.postman_collection.json
Main Postman collection containing all API endpoints organized by modules:
- Authentication endpoints
- User management endpoints
- Donation management endpoints
- Claim management endpoints
- Admin endpoints
- Rating endpoints
- Notification endpoints
- Pickup endpoints
- Search endpoints
- Analytics endpoints
- Gamification endpoints
- Matching endpoints
- Report endpoints
- Verification endpoints
- Upload endpoints

### 2. FoodShare-Network-Environment.postman_environment.json
Postman environment file with variables for:
- Base URL configuration
- Authentication tokens
- User IDs
- Test data IDs
- Environment-specific settings

## Setup Instructions

### 1. Import Collection
1. Open Postman
2. Click "Import" button
3. Select `FoodShare-Network-API.postman_collection.json`
4. Click "Import"

### 2. Import Environment
1. In Postman, click the gear icon (⚙️) in the top right
2. Click "Import"
3. Select `FoodShare-Network-Environment.postman_environment.json`
4. Click "Import"
5. Select the imported environment from the dropdown

### 3. Configure Environment Variables
Update the following variables in your environment:
- `base_url`: Set to your API base URL (default: http://localhost:5500/api/v1)
- `jwt_token`: Will be automatically set after login
- `refresh_token`: Will be automatically set after login
- `user_id`: Will be automatically set after login
- `donation_id`: Will be automatically set after creating a donation
- `claim_id`: Will be automatically set after creating a claim

## Usage Instructions

### 1. Authentication Flow
1. **Register User**: Use the "Register User" request to create a new user
2. **Login**: Use the "Login" request to authenticate and get tokens
3. **Refresh Token**: Use the "Refresh Token" request to get new access tokens
4. **Logout**: Use the "Logout" request to invalidate tokens

### 2. User Management
1. **Get Profile**: Retrieve current user's profile
2. **Update Profile**: Update user profile information
3. **Add Address**: Add a new address for the user
4. **Get Addresses**: Retrieve all user addresses
5. **Update Address**: Update an existing address
6. **Delete Address**: Remove an address

### 3. Donation Management
1. **Create Donation**: Create a new food donation
2. **Get All Donations**: Retrieve donations with filtering
3. **Get Donation by ID**: Get specific donation details
4. **Update Donation**: Update donation information
5. **Delete Donation**: Remove a donation
6. **Upload Images**: Upload images for a donation
7. **Search Donations**: Search donations with filters
8. **Get Smart Matches**: Get personalized donation matches

### 4. Claim Management
1. **Create Claim**: Create a claim for a donation
2. **Get User Claims**: Retrieve user's claims
3. **Get Claim by ID**: Get specific claim details
4. **Confirm Claim**: Confirm a claim (donor action)
5. **Cancel Claim**: Cancel a claim
6. **Complete Claim**: Mark claim as completed

### 5. Admin Operations
1. **Get Dashboard**: Get admin dashboard statistics
2. **Get Users**: Get user management data
3. **Update User Status**: Suspend/activate users
4. **Delete User**: Remove users
5. **Get Analytics**: Get comprehensive analytics
6. **Get Reports**: Get system reports
7. **Broadcast Notification**: Send system notifications

### 6. Rating System
1. **Create Rating**: Rate a donation or user
2. **Get User Ratings**: Get user's ratings
3. **Update Rating**: Update an existing rating
4. **Delete Rating**: Remove a rating
5. **Flag Rating**: Flag inappropriate ratings

### 7. Notification System
1. **Get Notifications**: Get user notifications
2. **Get Settings**: Get notification settings
3. **Update Settings**: Update notification preferences
4. **Mark as Read**: Mark notifications as read
5. **Add Push Token**: Add push notification token

### 8. Pickup Management
1. **Get Pickup Assignments**: Get pickup assignments
2. **Accept Pickup**: Accept a pickup assignment
3. **Start Pickup**: Start pickup journey
4. **Complete Pickup**: Complete pickup
5. **Verify Pickup**: Verify pickup completion

### 9. Search Functionality
1. **Search Donations**: Search donations with filters
2. **Search Users**: Search users with filters
3. **Search Claims**: Search claims with filters
4. **Get Suggestions**: Get search suggestions
5. **Save Search**: Save search queries

### 10. Analytics
1. **Get Platform Overview**: Get platform analytics
2. **Get User Analytics**: Get user-specific analytics
3. **Get Donation Analytics**: Get donation analytics
4. **Get Geographic Analytics**: Get location-based analytics
5. **Get Performance Metrics**: Get system performance data

### 11. Gamification
1. **Get Achievements**: Get user achievements
2. **Unlock Achievement**: Unlock new achievements
3. **Get Badges**: Get user badges
4. **Award Badge**: Award badges to users
5. **Get Streaks**: Get user streaks
6. **Update Streaks**: Update streak data
7. **Get Points**: Get user points
8. **Add Points**: Add points to user
9. **Get Leaderboard**: Get gamification leaderboard

### 12. Matching System
1. **Get Smart Matches**: Get personalized matches
2. **Get Recommendations**: Get recommendations
3. **Search Matches**: Search with filters
4. **Get Insights**: Get matching insights
5. **Get Preferences**: Get matching preferences
6. **Update Preferences**: Update matching preferences
7. **Like Match**: Like a match
8. **Save Match**: Save a match
9. **Provide Feedback**: Provide match feedback

### 13. Reports
1. **Create Report**: Create a new report
2. **Get Reports**: Get reports (admin)
3. **Get User Reports**: Get user's reports
4. **Update Report Status**: Update report status (admin)
5. **Get Report Stats**: Get report statistics

### 14. Verification
1. **Submit Document**: Submit verification document
2. **Get Documents**: Get user's verification documents
3. **Check Status**: Check verification status
4. **Get History**: Get verification history
5. **Get Pending**: Get pending verifications (admin)
6. **Update Status**: Update verification status (admin)

### 15. File Uploads
1. **Upload File**: Upload a single file
2. **Upload Files**: Upload multiple files
3. **Upload Image**: Upload an image file
4. **Upload Document**: Upload a document file
5. **Get Files**: Get files by entity
6. **Delete File**: Delete a file
7. **Generate Presigned URL**: Generate file access URL

## Test Data

### Pre-configured Test Data
The collection includes pre-configured test data for:
- User registration and login
- Donation creation
- Claim creation
- Address management
- Rating creation
- File uploads

### Using Test Data
1. **User Data**: Use the test users from `test-data/users.json`
2. **Donation Data**: Use the test donations from `test-data/donations.json`
3. **Claim Data**: Use the test claims from `test-data/claims.json`

## Environment Variables

### Base Configuration
- `base_url`: API base URL
- `jwt_token`: JWT access token
- `refresh_token`: Refresh token
- `user_id`: Current user ID
- `donation_id`: Current donation ID
- `claim_id`: Current claim ID

### User IDs
- `admin_user_id`: Admin user ID
- `donor_user_id`: Donor user ID
- `recipient_user_id`: Recipient user ID
- `volunteer_user_id`: Volunteer user ID

### Test Data
- `test_email`: Test user email
- `test_password`: Test user password
- `test_phone`: Test user phone
- `test_address`: Test address data

## Authentication

### JWT Token Management
1. **Login**: Automatically sets `jwt_token` and `refresh_token`
2. **Refresh**: Updates `jwt_token` with new token
3. **Logout**: Clears tokens

### Token Usage
- Most endpoints require authentication
- Include `Authorization: Bearer {{jwt_token}}` header
- Admin endpoints require admin role

## Error Handling

### Common Error Responses
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Missing or invalid authentication
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource already exists
- `500 Internal Server Error`: Server error

### Error Response Format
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

## Testing Tips

### 1. Authentication Flow
1. Start with user registration or login
2. Use the returned tokens for authenticated requests
3. Refresh tokens before they expire
4. Test logout functionality

### 2. Data Flow
1. Create user and get authentication
2. Add user address
3. Create donation
4. Create claim for donation
5. Confirm and complete claim
6. Rate the experience

### 3. Admin Testing
1. Use admin user credentials
2. Test user management functions
3. Test system analytics
4. Test report management
5. Test system settings

### 4. Error Testing
1. Test with invalid data
2. Test with missing authentication
3. Test with insufficient permissions
4. Test with non-existent resources

### 5. Performance Testing
1. Test with large datasets
2. Test concurrent requests
3. Test file uploads
4. Test search functionality

## Troubleshooting

### Common Issues
1. **Authentication Errors**: Check JWT token validity
2. **Permission Errors**: Verify user roles and permissions
3. **Validation Errors**: Check request body format
4. **Network Errors**: Verify server is running and accessible

### Debug Tips
1. Check request headers and body
2. Verify environment variables
3. Check server logs
4. Test with minimal data first

### Support
1. Check API documentation
2. Review error messages
3. Test with known good data
4. Contact development team

## Collection Structure

### Folders
- **Authentication**: Login, registration, token management
- **Users**: Profile, addresses, analytics, social features
- **Donations**: Creation, management, search, matching
- **Claims**: Creation, confirmation, completion
- **Admin**: User management, analytics, system settings
- **Ratings**: Rating creation, management, moderation
- **Notifications**: Notification management, settings
- **Pickups**: Pickup assignments, tracking, verification
- **Search**: Advanced search functionality
- **Analytics**: Platform, user, and performance analytics
- **Gamification**: Achievements, badges, points, streaks
- **Matching**: Smart matching, preferences, feedback
- **Reports**: Report creation, management, resolution
- **Verification**: Document verification, status tracking
- **Uploads**: File upload, management, access

### Request Organization
- Each request includes proper authentication
- Pre-request scripts for dynamic data
- Test scripts for response validation
- Environment variable usage
- Error handling examples

## Best Practices

### 1. Request Organization
- Group related requests in folders
- Use descriptive names
- Include proper documentation
- Set up pre-request and test scripts

### 2. Environment Management
- Use environment variables for dynamic data
- Separate environments for different stages
- Keep sensitive data in environment variables
- Use collection variables for shared data

### 3. Testing Strategy
- Test happy path scenarios
- Test error conditions
- Test edge cases
- Test security measures

### 4. Data Management
- Use test data consistently
- Clean up test data after testing
- Use realistic test data
- Test with different user roles

### 5. Documentation
- Document each request purpose
- Include example responses
- Document error scenarios
- Keep documentation updated
