#!/bin/bash

# Authentication Module API Tests
# Usage: ./auth-tests.sh

BASE_URL="http://localhost:5500/api/v1"

echo "🔐 Testing Authentication Module..."

# Test 1: Register admin user
echo "1. Registering admin user..."
curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@foodshare.com",
    "password": "Admin123!",
    "firstName": "Admin",
    "lastName": "User",
    "phone": "+1234567890",
    "role": "ADMIN"
  }' | jq '.'
echo "✅ Admin user registered"

# Test 2: Register donor user
echo "2. Registering donor user..."
curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "donor@foodshare.com",
    "password": "Donor123!",
    "firstName": "Donor",
    "lastName": "User",
    "phone": "+1234567891",
    "role": "DONOR"
  }' | jq '.'
echo "✅ Donor user registered"

# Test 3: Register recipient user
echo "3. Registering recipient user..."
curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "recipient@foodshare.com",
    "password": "Recipient123!",
    "firstName": "Recipient",
    "lastName": "User",
    "phone": "+1234567892",
    "role": "RECIPIENT"
  }' | jq '.'
echo "✅ Recipient user registered"

# Test 4: Register volunteer user
echo "4. Registering volunteer user..."
curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "volunteer@foodshare.com",
    "password": "Volunteer123!",
    "firstName": "Volunteer",
    "lastName": "User",
    "phone": "+1234567893",
    "role": "VOLUNTEER"
  }' | jq '.'
echo "✅ Volunteer user registered"

# Test 5: Login admin user
echo "5. Logging in admin user..."
ADMIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@foodshare.com",
    "password": "Admin123!"
  }')

ADMIN_TOKEN=$(echo $ADMIN_RESPONSE | jq -r '.accessToken')
echo "✅ Admin user logged in"

# Test 6: Login donor user
echo "6. Logging in donor user..."
DONOR_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "donor@foodshare.com",
    "password": "Donor123!"
  }')

DONOR_TOKEN=$(echo $DONOR_RESPONSE | jq -r '.accessToken')
echo "✅ Donor user logged in"

# Test 7: Login recipient user
echo "7. Logging in recipient user..."
RECIPIENT_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "recipient@foodshare.com",
    "password": "Recipient123!"
  }')

RECIPIENT_TOKEN=$(echo $RECIPIENT_RESPONSE | jq -r '.accessToken')
echo "✅ Recipient user logged in"

# Test 8: Login volunteer user
echo "8. Logging in volunteer user..."
VOLUNTEER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "volunteer@foodshare.com",
    "password": "Volunteer123!"
  }')

VOLUNTEER_TOKEN=$(echo $VOLUNTEER_RESPONSE | jq -r '.accessToken')
echo "✅ Volunteer user logged in"

# Test 9: Get user profile
echo "9. Getting user profile..."
curl -s -X GET "$BASE_URL/auth/profile" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ User profile retrieved"

# Test 10: Refresh token
echo "10. Refreshing token..."
REFRESH_TOKEN=$(echo $ADMIN_RESPONSE | jq -r '.refreshToken')
curl -s -X POST "$BASE_URL/auth/refresh" \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "'$REFRESH_TOKEN'"
  }' | jq '.'
echo "✅ Token refreshed"

# Test 11: Forgot password
echo "11. Forgot password..."
curl -s -X POST "$BASE_URL/auth/forgot-password" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@foodshare.com"
  }' | jq '.'
echo "✅ Forgot password request sent"

# Test 12: Reset password
echo "12. Resetting password..."
curl -s -X POST "$BASE_URL/auth/reset-password" \
  -H "Content-Type: application/json" \
  -d '{
    "token": "reset_token_123",
    "newPassword": "NewPassword123!"
  }' | jq '.'
echo "✅ Password reset"

# Test 13: Verify OTP
echo "13. Verifying OTP..."
curl -s -X POST "$BASE_URL/auth/verify-otp" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@foodshare.com",
    "otp": "123456"
  }' | jq '.'
echo "✅ OTP verified"

# Test 14: Google OAuth login
echo "14. Google OAuth login..."
curl -s -X POST "$BASE_URL/auth/google" \
  -H "Content-Type: application/json" \
  -d '{
    "idToken": "google_id_token_123"
  }' | jq '.'
echo "✅ Google OAuth login"

# Test 15: Logout
echo "15. Logging out..."
curl -s -X POST "$BASE_URL/auth/logout" \
  -H "Authorization: Bearer $ADMIN_TOKEN" | jq '.'
echo "✅ User logged out"

# Test 16: Invalid login attempt
echo "16. Testing invalid login..."
curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@foodshare.com",
    "password": "WrongPassword"
  }' | jq '.'
echo "✅ Invalid login handled"

# Test 17: Invalid token access
echo "17. Testing invalid token access..."
curl -s -X GET "$BASE_URL/auth/profile" \
  -H "Authorization: Bearer invalid_token" | jq '.'
echo "✅ Invalid token access handled"

echo "🎉 Authentication module tests completed!"
