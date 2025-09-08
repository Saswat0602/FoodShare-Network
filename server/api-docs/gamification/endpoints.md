# Gamification Module API Endpoints

## Overview
The Gamification module provides achievements, badges, streaks, points, and rewards to encourage user engagement and positive behavior.

## Base URL
```
http://localhost:5500/api/v1/gamification
```

## Authentication
All endpoints require JWT authentication via the `Authorization: Bearer <token>` header.

## Endpoints

### 1. Achievements

#### Get User Achievements
**GET** `/gamification/achievements/:userId`

Gets achievements for a specific user.

**Response:**
```json
{
  "achievements": [
    {
      "id": "first_donation",
      "name": "First Donation",
      "description": "Made your first donation",
      "points": 100,
      "category": "donation",
      "icon": "🎁",
      "rarity": "common",
      "unlockedAt": "2024-01-15T10:00:00Z"
    }
  ],
  "totalAchievements": 15,
  "unlockedCount": 8
}
```

#### Unlock Achievement
**POST** `/gamification/unlock-achievement`

Unlocks an achievement for the authenticated user.

**Request Body:**
```json
{
  "achievementId": "first_donation",
  "unlockedAt": "2024-01-15T10:00:00Z"
}
```

**Response:**
```json
{
  "achievementId": "first_donation",
  "unlockedAt": "2024-01-15T10:00:00Z",
  "pointsAwarded": 100,
  "message": "Achievement unlocked!"
}
```

#### Get Achievement Statistics
**GET** `/gamification/achievements/:userId/stats`

Gets achievement statistics for a user.

**Response:**
```json
{
  "totalAchievements": 15,
  "unlockedAchievements": 8,
  "completionRate": 0.53,
  "pointsEarned": 1200,
  "categories": {
    "donation": 5,
    "volunteer": 2,
    "impact": 1
  }
}
```

### 2. Badges

#### Get User Badges
**GET** `/gamification/badges/:userId`

Gets badges for a specific user.

**Response:**
```json
{
  "badges": [
    {
      "id": "early_bird",
      "name": "Early Bird",
      "description": "Active in the morning hours",
      "icon": "🌅",
      "category": "time",
      "rarity": "common",
      "awardedAt": "2024-01-15T08:00:00Z"
    }
  ],
  "totalBadges": 20,
  "awardedCount": 12
}
```

#### Award Badge
**POST** `/gamification/award-badge`

Awards a badge to the authenticated user.

**Request Body:**
```json
{
  "badgeId": "early_bird",
  "awardedAt": "2024-01-15T08:00:00Z"
}
```

**Response:**
```json
{
  "badgeId": "early_bird",
  "awardedAt": "2024-01-15T08:00:00Z",
  "message": "Badge awarded!"
}
```

#### Get Badge Statistics
**GET** `/gamification/badges/:userId/stats`

Gets badge statistics for a user.

**Response:**
```json
{
  "totalBadges": 20,
  "awardedBadges": 12,
  "completionRate": 0.6,
  "categories": {
    "time": 4,
    "consistency": 3,
    "speed": 2,
    "impact": 3
  }
}
```

### 3. Streaks

#### Get User Streaks
**GET** `/gamification/streaks/:userId`

Gets streaks for a specific user.

**Response:**
```json
{
  "streaks": [
    {
      "type": "donation",
      "currentStreak": 7,
      "longestStreak": 30,
      "lastActivity": "2024-01-15T10:00:00Z",
      "streakStartDate": "2024-01-09T10:00:00Z"
    }
  ],
  "totalStreaks": 3,
  "activeStreaks": 2
}
```

#### Update Streak
**POST** `/gamification/streaks/update`

Updates a streak for the authenticated user.

**Request Body:**
```json
{
  "type": "donation",
  "currentStreak": 8,
  "longestStreak": 30,
  "lastActivity": "2024-01-15T10:00:00Z"
}
```

**Response:**
```json
{
  "type": "donation",
  "currentStreak": 8,
  "longestStreak": 30,
  "lastActivity": "2024-01-15T10:00:00Z",
  "message": "Streak updated!"
}
```

#### Increment Streak
**POST** `/gamification/streaks/increment/:type`

Increments a streak for a specific type.

**Response:**
```json
{
  "type": "donation",
  "currentStreak": 9,
  "longestStreak": 30,
  "lastActivity": "2024-01-15T10:00:00Z",
  "message": "Streak incremented!"
}
```

### 4. Points System

#### Get User Points
**GET** `/gamification/points/:userId`

Gets points for a specific user.

**Response:**
```json
{
  "totalPoints": 2500,
  "pointsHistory": [
    {
      "action": "add",
      "points": 100,
      "reason": "Completed donation",
      "category": "donation",
      "timestamp": "2024-01-15T10:00:00Z"
    }
  ],
  "categories": {
    "donation": 1500,
    "volunteer": 800,
    "bonus": 200
  }
}
```

#### Update Points
**POST** `/gamification/points/update`

Updates points for the authenticated user.

**Request Body:**
```json
{
  "action": "add",
  "points": 100,
  "reason": "Completed donation"
}
```

**Response:**
```json
{
  "action": "add",
  "points": 100,
  "reason": "Completed donation",
  "newTotal": 2600,
  "message": "Points updated!"
}
```

#### Add Points
**POST** `/gamification/points/add`

Adds points to the authenticated user.

**Request Body:**
```json
{
  "points": 50,
  "reason": "Helped community"
}
```

**Response:**
```json
{
  "points": 50,
  "reason": "Helped community",
  "newTotal": 2650,
  "message": "Points added!"
}
```

### 5. Leaderboard
**GET** `/gamification/leaderboard`

Gets the gamification leaderboard.

**Query Parameters:**
- `limit`: Number of entries to return (default: 10)

**Response:**
```json
{
  "leaderboard": [
    {
      "rank": 1,
      "userId": "user123",
      "username": "FoodHero",
      "points": 5000,
      "badges": 15,
      "achievements": 8,
      "streaks": 3
    }
  ],
  "totalUsers": 1000,
  "userRank": 25
}
```

### 6. Challenges
**GET** `/gamification/challenges`

Gets available challenges for the authenticated user.

**Response:**
```json
{
  "challenges": [
    {
      "id": "weekly_donor",
      "name": "Weekly Donor Challenge",
      "description": "Make 3 donations this week",
      "points": 300,
      "category": "donation",
      "duration": "weekly",
      "target": 3,
      "current": 2,
      "isActive": true,
      "expiresAt": "2024-01-21T23:59:59Z"
    }
  ],
  "totalChallenges": 5,
  "activeChallenges": 3
}
```

### 7. Rewards
**GET** `/gamification/rewards/:userId`

Gets rewards for a specific user.

**Response:**
```json
{
  "rewards": [
    {
      "id": "discount_coupon",
      "name": "10% Discount Coupon",
      "description": "Get 10% off at partner restaurants",
      "type": "discount",
      "value": 10,
      "currency": "percentage",
      "expiryDate": "2024-02-15T23:59:59Z",
      "isRedeemed": false
    }
  ],
  "totalRewards": 8,
  "availableRewards": 5
}
```

### 8. My-* Endpoints (Current User)

#### Get My Achievements
**GET** `/gamification/my-achievements`

Gets achievements for the authenticated user.

#### Get My Badges
**GET** `/gamification/my-badges`

Gets badges for the authenticated user.

#### Get My Streaks
**GET** `/gamification/my-streaks`

Gets streaks for the authenticated user.

#### Get My Points
**GET** `/gamification/my-points`

Gets points for the authenticated user.

#### Get My Rewards
**GET** `/gamification/my-rewards`

Gets rewards for the authenticated user.

#### Get My Challenges
**GET** `/gamification/my-challenges`

Gets challenges for the authenticated user.

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Achievement already unlocked",
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "User not found",
  "error": "Not Found"
}
```

## Test Data

### Unlock Achievement
```json
{
  "achievementId": "first_donation",
  "unlockedAt": "2024-01-15T10:00:00Z"
}
```

### Award Badge
```json
{
  "badgeId": "early_bird",
  "awardedAt": "2024-01-15T08:00:00Z"
}
```

### Update Streak
```json
{
  "type": "donation",
  "currentStreak": 8,
  "longestStreak": 30,
  "lastActivity": "2024-01-15T10:00:00Z"
}
```

### Update Points
```json
{
  "action": "add",
  "points": 100,
  "reason": "Completed donation"
}
```

## Security Considerations

1. **Authentication Required**: All endpoints require valid JWT tokens
2. **User Isolation**: Users can only access their own gamification data
3. **Point Validation**: Point calculations are validated server-side
4. **Achievement Integrity**: Achievements cannot be manually unlocked without proper validation
5. **Rate Limiting**: API calls are rate-limited to prevent abuse

## Testing Scenarios

1. **Happy Path**: Unlock achievement → Award badge → Update streak → Add points
2. **Leaderboard**: Get leaderboard → Check user rank
3. **Challenges**: Get challenges → Complete challenge → Get rewards
4. **Invalid Data**: Test with invalid achievement IDs, negative points, invalid dates
5. **Unauthorized Access**: Test without authentication tokens
6. **Edge Cases**: Test with maximum points, expired rewards, completed challenges
