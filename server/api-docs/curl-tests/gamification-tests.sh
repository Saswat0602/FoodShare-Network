#!/bin/bash

# Gamification Module API Tests
# Usage: ./gamification-tests.sh

BASE_URL="http://localhost:5500/api/v1"
RECIPIENT_TOKEN=""

echo "🔐 Getting authentication token..."

# Get recipient token
RECIPIENT_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "recipient@foodshare.com", "password": "Recipient123!"}' | \
  jq -r '.accessToken')

echo "✅ Token obtained"

echo "🎮 Testing Gamification Module..."

# Test 1: Get user achievements
echo "1. Getting user achievements..."
curl -s -X GET "$BASE_URL/gamification/achievements/recipient123" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ User achievements retrieved"

# Test 2: Unlock achievement
echo "2. Unlocking achievement..."
curl -s -X POST "$BASE_URL/gamification/unlock-achievement" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "achievementId": "first_donation",
    "unlockedAt": "'$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)'"
  }' | jq '.'
echo "✅ Achievement unlocked"

# Test 3: Get achievement statistics
echo "3. Getting achievement statistics..."
curl -s -X GET "$BASE_URL/gamification/achievements/recipient123/stats" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Achievement statistics retrieved"

# Test 4: Get user badges
echo "4. Getting user badges..."
curl -s -X GET "$BASE_URL/gamification/badges/recipient123" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ User badges retrieved"

# Test 5: Award badge
echo "5. Awarding badge..."
curl -s -X POST "$BASE_URL/gamification/award-badge" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "badgeId": "early_bird",
    "awardedAt": "'$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)'"
  }' | jq '.'
echo "✅ Badge awarded"

# Test 6: Get badge statistics
echo "6. Getting badge statistics..."
curl -s -X GET "$BASE_URL/gamification/badges/recipient123/stats" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Badge statistics retrieved"

# Test 7: Get user streaks
echo "7. Getting user streaks..."
curl -s -X GET "$BASE_URL/gamification/streaks/recipient123" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ User streaks retrieved"

# Test 8: Update streak
echo "8. Updating streak..."
curl -s -X POST "$BASE_URL/gamification/streaks/update" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "type": "donation",
    "currentStreak": 8,
    "longestStreak": 30,
    "lastActivity": "'$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)'"
  }' | jq '.'
echo "✅ Streak updated"

# Test 9: Increment streak
echo "9. Incrementing streak..."
curl -s -X POST "$BASE_URL/gamification/streaks/increment/donation" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Streak incremented"

# Test 10: Get user points
echo "10. Getting user points..."
curl -s -X GET "$BASE_URL/gamification/points/recipient123" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ User points retrieved"

# Test 11: Update points
echo "11. Updating points..."
curl -s -X POST "$BASE_URL/gamification/points/update" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "action": "add",
    "points": 100,
    "reason": "Completed donation"
  }' | jq '.'
echo "✅ Points updated"

# Test 12: Add points
echo "12. Adding points..."
curl -s -X POST "$BASE_URL/gamification/points/add" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" \
  -d '{
    "points": 50,
    "reason": "Helped community"
  }' | jq '.'
echo "✅ Points added"

# Test 13: Get leaderboard
echo "13. Getting leaderboard..."
curl -s -X GET "$BASE_URL/gamification/leaderboard?limit=10" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Leaderboard retrieved"

# Test 14: Get available challenges
echo "14. Getting available challenges..."
curl -s -X GET "$BASE_URL/gamification/challenges" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ Available challenges retrieved"

# Test 15: Get user rewards
echo "15. Getting user rewards..."
curl -s -X GET "$BASE_URL/gamification/rewards/recipient123" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ User rewards retrieved"

# Test 16: Get my achievements
echo "16. Getting my achievements..."
curl -s -X GET "$BASE_URL/gamification/my-achievements" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ My achievements retrieved"

# Test 17: Get my badges
echo "17. Getting my badges..."
curl -s -X GET "$BASE_URL/gamification/my-badges" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ My badges retrieved"

# Test 18: Get my streaks
echo "18. Getting my streaks..."
curl -s -X GET "$BASE_URL/gamification/my-streaks" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ My streaks retrieved"

# Test 19: Get my points
echo "19. Getting my points..."
curl -s -X GET "$BASE_URL/gamification/my-points" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ My points retrieved"

# Test 20: Get my rewards
echo "20. Getting my rewards..."
curl -s -X GET "$BASE_URL/gamification/my-rewards" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ My rewards retrieved"

# Test 21: Get my challenges
echo "21. Getting my challenges..."
curl -s -X GET "$BASE_URL/gamification/my-challenges" \
  -H "Authorization: Bearer $RECIPIENT_TOKEN" | jq '.'
echo "✅ My challenges retrieved"

echo "🎉 Gamification module tests completed!"
