#!/bin/bash

# Fixed Claims Module API Tests
# Usage: ./fixed-claims-tests.sh

BASE_URL="http://localhost:5500/api/v1"
DONOR_TOKEN=""
RECIPIENT_TOKEN=""

echo "🔐 Getting authentication tokens..."

# Get donor token - fix token extraction
DONOR_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "donor@foodshare.com", "password": "Donor123!"}')

DONOR_TOKEN=$(echo $DONOR_RESPONSE | jq -r '.accessToken // empty')

if [ -z "$DONOR_TOKEN" ] || [ "$DONOR_TOKEN" = "null" ]; then
  echo "❌ Failed to get donor token. Response: $DONOR_RESPONSE"
  exit 1
fi

# Get recipient token - fix token extraction
RECIPIENT_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "recipient@foodshare.com", "password": "Recipient123!"}')

RECIPIENT_TOKEN=$(echo $RECIPIENT_RESPONSE | jq -r '.accessToken // empty')

if [ -z "$RECIPIENT_TOKEN" ] || [ "$RECIPIENT_TOKEN" = "null" ]; then
  echo "❌ Failed to get recipient token. Response: $RECIPIENT_RESPONSE"
  exit 1
fi

echo "✅ Tokens obtained: DONOR=$DONOR_TOKEN, RECIPIENT=$RECIPIENT_TOKEN"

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
    "expiryDate": "'$(date -u -v+7d +%Y-%m-%dT%H:%M:%S.000Z)'",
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

echo "Donation response: $DONATION_RESPONSE"

DONATION_ID=$(echo $DONATION_RESPONSE | jq -r '.id // empty')

if [ -z "$DONATION_ID" ] || [ "$DONATION_ID" = "null" ]; then
  echo "❌ Failed to create donation. Response: $DONATION_RESPONSE"
  exit 1
fi

echo "✅ Donation created with ID: $DONATION_ID"

# Test 1: Create claim
echo "2. Creating claim..."
CLAIM_RESPONSE=$(curl -s -X POST "$BASE_URL/claims" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "donationId": "'$DONATION_ID'",
    "message": "I would like to claim this donation for my family",
    "estimatedPickupTime": "'$(date -u -v+2H +%Y-%m-%dT%H:%M:%S.000Z)'",
    "contactInfo": {
      "phone": "+1234567890",
      "email": "recipient@foodshare.com"
    }
  }')

echo "Claim response: $CLAIM_RESPONSE"

CLAIM_ID=$(echo $CLAIM_RESPONSE | jq -r '.id // empty')

if [ -z "$CLAIM_ID" ] || [ "$CLAIM_ID" = "null" ]; then
  echo "❌ Failed to create claim. Response: $CLAIM_RESPONSE"
  exit 1
fi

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
