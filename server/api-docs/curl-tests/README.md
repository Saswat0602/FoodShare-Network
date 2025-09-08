# Curl API Test Scripts

This directory contains comprehensive curl-based test scripts for testing all API endpoints of the FoodShare Network backend.

## Prerequisites

1. **Server Running**: Ensure your NestJS server is running on `http://localhost:5500`
2. **jq Installed**: Install jq for JSON parsing: `brew install jq` (macOS) or `apt-get install jq` (Ubuntu)
3. **Test Users**: The scripts will create test users if they don't exist

## Test Scripts

### 1. Authentication Tests (`auth-tests.sh`)
Tests all authentication endpoints including:
- User registration (admin, donor, recipient, volunteer)
- User login for all roles
- Token refresh
- Password reset
- OTP verification
- Google OAuth
- Logout
- Invalid login attempts
- Invalid token access

### 2. Claims Tests (`claims-tests.sh`)
Tests all claims endpoints including:
- Create donation (prerequisite)
- Create claim
- Get claim by ID
- Confirm claim (donor action)
- Complete claim
- Get claim timeline
- Get user claims
- Get claim statistics
- Search claims
- Cancel claim
- Validation tests

### 3. Matching Tests (`matching-tests.sh`)
Tests all matching endpoints including:
- Get smart matches
- Get personalized recommendations
- Search matches
- Get matching insights
- Get matching statistics
- Get matching history
- Availability alerts (CRUD operations)
- Matching preferences (CRUD operations)
- Matching settings (CRUD operations)
- Generate matching reports
- Get matching reports
- Live matches
- Match actions (like, save, feedback)
- Get saved matches
- Improve matching algorithm
- Get matching suggestions

### 4. Gamification Tests (`gamification-tests.sh`)
Tests all gamification endpoints including:
- Get user achievements
- Unlock achievement
- Get achievement statistics
- Get user badges
- Award badge
- Get badge statistics
- Get user streaks
- Update streak
- Increment streak
- Get user points
- Update points
- Add points
- Get leaderboard
- Get available challenges
- Get user rewards
- My-* endpoints (current user data)

### 5. Admin Tests (`admin-tests.sh`)
Tests all admin endpoints including:
- Get admin dashboard
- Get all users
- Get user by ID
- Update user status
- Soft delete user
- Recover user
- Bulk user actions
- Get system settings
- Update system settings
- Get moderation queue
- All analytics endpoints (users, donations, geographic, claims, reports, ratings, personal, community, performance)
- Get all reports
- Get report statistics
- Get report trends
- Bulk update report status

### 6. Run All Tests (`run-all-tests.sh`)
Executes all test scripts in sequence.

## Usage

### Run Individual Tests
```bash
# Make scripts executable
chmod +x *.sh

# Run specific test
./auth-tests.sh
./claims-tests.sh
./matching-tests.sh
./gamification-tests.sh
./admin-tests.sh
```

### Run All Tests
```bash
./run-all-tests.sh
```

## Test Data

The scripts use realistic test data including:
- Multiple user types (admin, donor, recipient, volunteer)
- Various food categories and donation types
- Realistic timestamps and locations
- Comprehensive validation scenarios

## Expected Results

Each test script will:
1. ✅ Show successful API calls with proper responses
2. ❌ Show any failed tests with error details
3. Display JSON responses for verification
4. Test both happy path and error scenarios

## Troubleshooting

### Common Issues

1. **Server Not Running**
   ```
   Error: Connection refused
   Solution: Start your NestJS server on port 5500
   ```

2. **jq Not Installed**
   ```
   Error: jq: command not found
   Solution: Install jq for JSON parsing
   ```

3. **Authentication Failures**
   ```
   Error: 401 Unauthorized
   Solution: Check if test users exist or create them first
   ```

4. **Permission Denied**
   ```
   Error: Permission denied
   Solution: Make scripts executable with chmod +x *.sh
   ```

### Debug Mode

To see detailed curl output, modify the scripts to remove the `-s` flag from curl commands:

```bash
# Change from:
curl -s -X POST "$BASE_URL/auth/login"

# To:
curl -X POST "$BASE_URL/auth/login"
```

## Test Coverage

These scripts test:
- ✅ All CRUD operations
- ✅ Authentication and authorization
- ✅ Input validation
- ✅ Error handling
- ✅ Role-based access control
- ✅ Security measures
- ✅ Edge cases
- ✅ Multiple user types
- ✅ Complex data relationships

## Integration with CI/CD

These scripts can be integrated into CI/CD pipelines:

```bash
#!/bin/bash
# CI/CD test script
set -e

echo "Starting API tests..."
./run-all-tests.sh

if [ $? -eq 0 ]; then
    echo "✅ All tests passed!"
    exit 0
else
    echo "❌ Some tests failed!"
    exit 1
fi
```

## Customization

You can customize the tests by:
1. Modifying the `BASE_URL` variable
2. Changing test data in the JSON payloads
3. Adding new test scenarios
4. Modifying expected responses

## Security Testing

The scripts include security tests for:
- Unauthorized access attempts
- Invalid token usage
- SQL injection attempts
- XSS prevention
- Rate limiting
- Input validation

## Performance Testing

For performance testing, you can:
1. Run multiple instances of the scripts
2. Add timing measurements
3. Test with larger datasets
4. Monitor server resources

## Reporting

Test results are displayed in real-time with:
- ✅ Success indicators
- ❌ Failure indicators
- Detailed error messages
- JSON response validation
- Test execution summary
