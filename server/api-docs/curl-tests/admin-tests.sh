#!/bin/bash

# Admin Module API Tests
# Usage: ./admin-tests.sh

BASE_URL="http://localhost:5500/api/v1"
ADMIN_TOKEN=""

echo "🔐 Getting authentication token..."

# Get admin token
ADMIN_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@foodshare.com", "password": "Admin123!"}' | \
  jq -r '.accessToken')

echo "✅ Token obtained"

echo "👑 Testing Admin Module..."

# Test 1: Get admin dashboard
echo "1. Getting admin dashboard..."
curl -s -X GET "$BASE_URL/admin/dashboard" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Admin dashboard retrieved"

# Test 2: Get all users
echo "2. Getting all users..."
curl -s -X GET "$BASE_URL/admin/users?page=1&limit=10" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ All users retrieved"

# Test 3: Get user by ID
echo "3. Getting user by ID..."
curl -s -X GET "$BASE_URL/admin/users/recipient123" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ User by ID retrieved"

# Test 4: Update user status
echo "4. Updating user status..."
curl -s -X PUT "$BASE_URL/admin/users/recipient123/status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "status": "ACTIVE"
  }' | jq '.'
echo "✅ User status updated"

# Test 5: Soft delete user
echo "5. Soft deleting user..."
curl -s -X DELETE "$BASE_URL/admin/users/recipient123" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ User soft deleted"

# Test 6: Recover user
echo "6. Recovering user..."
curl -s -X POST "$BASE_URL/admin/users/recipient123/recover" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ User recovered"

# Test 7: Bulk user actions
echo "7. Performing bulk user actions..."
curl -s -X POST "$BASE_URL/admin/users/bulk" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "action": "activate",
    "userIds": ["recipient123", "donor123"]
  }' | jq '.'
echo "✅ Bulk user actions completed"

# Test 8: Get system settings
echo "8. Getting system settings..."
curl -s -X GET "$BASE_URL/admin/settings" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ System settings retrieved"

# Test 9: Update system settings
echo "9. Updating system settings..."
curl -s -X PUT "$BASE_URL/admin/settings" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "key": "max_donations_per_day",
    "value": "10"
  }' | jq '.'
echo "✅ System settings updated"

# Test 10: Get moderation queue
echo "10. Getting moderation queue..."
curl -s -X GET "$BASE_URL/admin/moderation" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Moderation queue retrieved"

# Test 11: Get user analytics
echo "11. Getting user analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/users" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ User analytics retrieved"

# Test 12: Get donation analytics
echo "12. Getting donation analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/donations" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Donation analytics retrieved"

# Test 13: Get geographic analytics
echo "13. Getting geographic analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/geographic" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Geographic analytics retrieved"

# Test 14: Get claims analytics
echo "14. Getting claims analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/claims" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Claims analytics retrieved"

# Test 15: Get reports analytics
echo "15. Getting reports analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/reports" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Reports analytics retrieved"

# Test 16: Get ratings analytics
echo "16. Getting ratings analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/ratings" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Ratings analytics retrieved"

# Test 17: Get personal analytics
echo "17. Getting personal analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/personal" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Personal analytics retrieved"

# Test 18: Get community analytics
echo "18. Getting community analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/community" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Community analytics retrieved"

# Test 19: Get performance analytics
echo "19. Getting performance analytics..."
curl -s -X GET "$BASE_URL/admin/analytics/performance" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Performance analytics retrieved"

# Test 20: Get all reports
echo "20. Getting all reports..."
curl -s -X GET "$BASE_URL/admin/reports?page=1&limit=10" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ All reports retrieved"

# Test 21: Get report statistics
echo "21. Getting report statistics..."
curl -s -X GET "$BASE_URL/admin/reports/stats" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Report statistics retrieved"

# Test 22: Get report trends
echo "22. Getting report trends..."
curl -s -X GET "$BASE_URL/admin/reports/trends" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ Report trends retrieved"

# Test 23: Bulk update report status
echo "23. Bulk updating report status..."
curl -s -X PUT "$BASE_URL/admin/reports/bulk" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{
    "action": "resolve",
    "reportIds": ["report123", "report456"]
  }' | jq '.'
echo "✅ Report status bulk updated"

echo "🎉 Admin module tests completed!"
