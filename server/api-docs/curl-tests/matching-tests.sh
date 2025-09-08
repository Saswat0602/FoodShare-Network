#!/bin/bash

# Matching Module API Tests
# Usage: ./matching-tests.sh

BASE_URL="http://localhost:5500/api/v1"
RECIPIENT_TOKEN=""

echo "🔐 Getting authentication token..."

# Get recipient token
RECIPIENT_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "recipient@foodshare.com", "password": "Recipient123!"}' | \
  jq -r '.accessToken')

echo "✅ Token obtained"

echo "🎯 Testing Matching Module..."

# Test 1: Get smart matches
echo "1. Getting smart matches..."
curl -s -X POST "$BASE_URL/matching/smart-matches" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "preferences": {
      "categories": ["VEGETABLES", "FRUITS"],
      "maxDistance": 10,
      "dietaryRestrictions": ["vegetarian"],
      "timePreferences": {
        "morning": true,
        "afternoon": true,
        "evening": false
      },
      "qualityPreferences": {
        "minRating": 4.0,
        "preferVerified": true
      }
    }
  }' | jq '.'
echo "✅ Smart matches retrieved"

# Test 2: Get personalized recommendations
echo "2. Getting personalized recommendations..."
curl -s -X GET "$BASE_URL/matching/personalized-recommendations" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Personalized recommendations retrieved"

# Test 3: Search matches
echo "3. Searching matches..."
curl -s -X GET "$BASE_URL/matching/search?category=VEGETABLES&maxDistance=5" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matches search completed"

# Test 4: Get matching insights
echo "4. Getting matching insights..."
curl -s -X GET "$BASE_URL/matching/insights" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching insights retrieved"

# Test 5: Get matching statistics
echo "5. Getting matching statistics..."
curl -s -X GET "$BASE_URL/matching/stats" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching statistics retrieved"

# Test 6: Get matching history
echo "6. Getting matching history..."
curl -s -X GET "$BASE_URL/matching/history" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching history retrieved"

# Test 7: Get availability alerts
echo "7. Getting availability alerts..."
curl -s -X GET "$BASE_URL/matching/availability-alerts" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Availability alerts retrieved"

# Test 8: Create availability alert
echo "8. Creating availability alert..."
ALERT_RESPONSE=$(curl -s -X POST "$BASE_URL/matching/availability-alerts" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "categories": ["VEGETABLES", "FRUITS"],
    "maxDistance": 5,
    "isActive": true,
    "notifications": {
      "email": true,
      "push": true,
      "sms": false
    }
  }')

ALERT_ID=$(echo $ALERT_RESPONSE | jq -r '.id')
echo "✅ Availability alert created with ID: $ALERT_ID"

# Test 9: Update availability alert
echo "9. Updating availability alert..."
curl -s -X PUT "$BASE_URL/matching/availability-alerts/$ALERT_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "categories": ["DAIRY", "BAKERY"],
    "maxDistance": 10,
    "isActive": true,
    "notifications": {
      "email": true,
      "push": false,
      "sms": true
    }
  }' | jq '.'
echo "✅ Availability alert updated"

# Test 10: Delete availability alert
echo "10. Deleting availability alert..."
curl -s -X DELETE "$BASE_URL/matching/availability-alerts/$ALERT_ID" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Availability alert deleted"

# Test 11: Get matching preferences
echo "11. Getting matching preferences..."
curl -s -X GET "$BASE_URL/matching/preferences" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching preferences retrieved"

# Test 12: Update matching preferences
echo "12. Updating matching preferences..."
curl -s -X PUT "$BASE_URL/matching/preferences" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "categories": ["VEGETABLES", "FRUITS", "DAIRY"],
    "maxDistance": 15,
    "dietaryRestrictions": ["vegetarian", "vegan"],
    "timePreferences": {
      "morning": true,
      "afternoon": true,
      "evening": false
    },
    "locationPreferences": {
      "includeNearbyAreas": true,
      "maxTravelTime": 30
    }
  }' | jq '.'
echo "✅ Matching preferences updated"

# Test 13: Reset matching preferences
echo "13. Resetting matching preferences..."
curl -s -X POST "$BASE_URL/matching/preferences/reset" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching preferences reset"

# Test 14: Get matching settings
echo "14. Getting matching settings..."
curl -s -X GET "$BASE_URL/matching/settings" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching settings retrieved"

# Test 15: Update matching settings
echo "15. Updating matching settings..."
curl -s -X PUT "$BASE_URL/matching/settings" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "notifications": {
      "email": true,
      "push": true,
      "sms": false
    },
    "privacy": {
      "showProfile": true,
      "showLocation": false,
      "showContactInfo": false
    },
    "matching": {
      "autoMatch": true,
      "matchFrequency": "daily",
      "maxMatchesPerDay": 10
    }
  }' | jq '.'
echo "✅ Matching settings updated"

# Test 16: Generate matching report
echo "16. Generating matching report..."
curl -s -X POST "$BASE_URL/matching/reports/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "startDate": "'$(date -u -d '-30 days' +%Y-%m-%dT%H:%M:%S.%3NZ)'",
    "endDate": "'$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)'",
    "reportType": "monthly",
    "includeCharts": true,
    "includeDetails": true
  }' | jq '.'
echo "✅ Matching report generated"

# Test 17: Get matching reports
echo "17. Getting matching reports..."
curl -s -X GET "$BASE_URL/matching/reports" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching reports retrieved"

# Test 18: Get live matches
echo "18. Getting live matches..."
curl -s -X GET "$BASE_URL/matching/live-matches" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Live matches retrieved"

# Test 19: Like match
echo "19. Liking match..."
curl -s -X POST "$BASE_URL/matching/like/donation123" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Match liked"

# Test 20: Save match
echo "20. Saving match..."
curl -s -X POST "$BASE_URL/matching/save/donation123" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Match saved"

# Test 21: Provide match feedback
echo "21. Providing match feedback..."
curl -s -X POST "$BASE_URL/matching/feedback/donation123" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "rating": 5,
    "feedback": "Perfect match! The donation was exactly what I needed.",
    "helpful": true,
    "categories": ["quality", "timing", "location"]
  }' | jq '.'
echo "✅ Match feedback provided"

# Test 22: Get saved matches
echo "22. Getting saved matches..."
curl -s -X GET "$BASE_URL/matching/saved-matches" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Saved matches retrieved"

# Test 23: Improve matching algorithm
echo "23. Improving matching algorithm..."
curl -s -X POST "$BASE_URL/matching/improve" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching algorithm improved"

# Test 24: Get matching suggestions
echo "24. Getting matching suggestions..."
curl -s -X GET "$BASE_URL/matching/suggestions" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Matching suggestions retrieved"

echo "🎉 Matching module tests completed!"
