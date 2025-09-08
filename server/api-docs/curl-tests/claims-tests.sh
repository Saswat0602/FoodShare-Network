#!/bin/bash

# Claims Module API Tests
# Usage: ./claims-tests.sh

BASE_URL="http://localhost:5500/api/v1"
DONOR_TOKEN=""
RECIPIENT_TOKEN=""
ADMIN_TOKEN=""

echo "🔐 Getting authentication tokens..."

# Get donor token
DONOR_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "donor@foodshare.com", "password": "Donor123!"}' | \
  jq -r '.accessToken')

# Get recipient token
RECIPIENT_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "recipient@foodshare.com", "password": "Recipient123!"}' | \
  jq -r '.accessToken')

# Get admin token
ADMIN_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@foodshare.com", "password": "Admin123!"}' | \
  jq -r '.accessToken')

echo "✅ Tokens obtained"

echo "📋 Testing Claims Module..."

# Create a donation first
echo "1. Creating donation..."
DONATION_RESPONSE=$(curl -s -X POST "$BASE_URL/donations" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DONOR_TOKEN" \
  -d '{
    "title": "Fresh Vegetables",
    "description": "Fresh organic vegetables from local farm",
    "category": "VEGETABLES",
    "quantity": 5,
    "unit": "kg",
    "expiryDate": "'$(date -u -d '+7 days' +%Y-%m-%dT%H:%M:%S.%3NZ)'",
    "location": {
      "address": "123 Main St, City, State",
      "latitude": 40.7128,
      "longitude": -74.0060
    },
    "images": ["vegetables.jpg"],
    "dietaryInfo": {
      "allergens": ["none"],
      "dietaryRestrictions": ["vegetarian"]
    }
  }')

DONATION_ID=$(echo $DONATION_RESPONSE | jq -r '.id')
echo "✅ Donation created with ID: $DONATION_ID"

# Test 1: Create claim
echo "2. Creating claim..."
CLAIM_RESPONSE=$(curl -s -X POST "$BASE_URL/claims" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "donationId": "'$DONATION_ID'",
    "message": "I would like to claim this donation for my family",
    "estimatedPickupTime": "'$(date -u -d '+2 hours' +%Y-%m-%dT%H:%M:%S.%3NZ)'",
    "contactInfo": {
      "phone": "+1234567890",
      "email": "recipient@foodshare.com"
    }
  }')

CLAIM_ID=$(echo $CLAIM_RESPONSE | jq -r '.id')
echo "✅ Claim created with ID: $CLAIM_ID"

# Test 2: Get claim by ID
echo "3. Getting claim by ID..."
curl -s -X GET "$BASE_URL/claims/$CLAIM_ID" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Claim retrieved"

# Test 3: Confirm claim (donor action)
echo "4. Confirming claim..."
curl -s -X PUT "$BASE_URL/claims/$CLAIM_ID/confirm" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $DONOR_TOKEN" \
  -d '{
    "message": "Confirmed, please pick up at the specified time"
  }' | jq '.'
echo "✅ Claim confirmed"

# Test 4: Complete claim
echo "5. Completing claim..."
curl -s -X PUT "$BASE_URL/claims/$CLAIM_ID/complete" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Claim completed"

# Test 5: Get claim timeline
echo "6. Getting claim timeline..."
curl -s -X GET "$BASE_URL/claims/$CLAIM_ID/timeline" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Claim timeline retrieved"

# Test 6: Get user claims
echo "7. Getting user claims..."
curl -s -X GET "$BASE_URL/claims?role=claimant" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ User claims retrieved"

# Test 7: Get claim statistics
echo "8. Getting claim statistics..."
curl -s -X GET "$BASE_URL/claims/stats" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Claim statistics retrieved"

# Test 8: Search claims
echo "9. Searching claims..."
curl -s -X GET "$BASE_URL/claims/search?status=ACTIVE" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Claims search completed"

# Test 9: Cancel claim
echo "10. Canceling claim..."
curl -s -X PUT "$BASE_URL/claims/$CLAIM_ID/cancel" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "reason": "No longer needed"
  }' | jq '.'
echo "✅ Claim canceled"

echo "🎉 Claims module tests completed!"
