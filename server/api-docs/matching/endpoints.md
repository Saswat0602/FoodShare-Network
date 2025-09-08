# Matching Module API Endpoints

## Overview
The Matching module provides intelligent matching between donors and recipients, personalized recommendations, and advanced search capabilities.

## Base URL
```
http://localhost:5500/api/v1/matching
```

## Authentication
All endpoints require JWT authentication via the `Authorization: Bearer <token>` header.

## Endpoints

### 1. Get Smart Matches
**POST** `/matching/smart-matches`

Gets smart matches based on user preferences and algorithm.

**Request Body:**
```json
{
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
}
```

**Response:**
```json
{
  "matches": [
    {
      "donationId": "donation123",
      "title": "Fresh Vegetables",
      "category": "VEGETABLES",
      "distance": 2.5,
      "matchScore": 0.95,
      "reasons": ["Category match", "Distance close", "High quality"]
    }
  ],
  "totalMatches": 5,
  "algorithmVersion": "v2.1"
}
```

### 2. Get Personalized Recommendations
**GET** `/matching/personalized-recommendations`

Gets personalized recommendations based on user history and preferences.

**Response:**
```json
{
  "recommendations": [
    {
      "donationId": "donation456",
      "title": "Organic Fruits",
      "category": "FRUITS",
      "confidence": 0.88,
      "reason": "Based on your previous preferences"
    }
  ],
  "personalizationScore": 0.85
}
```

### 3. Search Matches
**GET** `/matching/search`

Searches matches with various filters.

**Query Parameters:**
- `category`: Food category
- `maxDistance`: Maximum distance in km
- `minRating`: Minimum rating
- `dietaryRestrictions`: Dietary restrictions
- `timeRange`: Time range for pickup

**Response:**
```json
{
  "matches": [
    {
      "donationId": "donation789",
      "title": "Fresh Bread",
      "category": "BAKERY",
      "distance": 1.2,
      "rating": 4.5,
      "availableUntil": "2024-01-15T18:00:00Z"
    }
  ],
  "totalMatches": 12,
  "filters": {
    "category": "BAKERY",
    "maxDistance": 5
  }
}
```

### 4. Get Matching Insights
**GET** `/matching/insights`

Gets insights about matching performance and user behavior.

**Response:**
```json
{
  "insights": {
    "matchSuccessRate": 0.75,
    "averageMatchTime": "15 minutes",
    "topCategories": ["VEGETABLES", "FRUITS", "BAKERY"],
    "preferredTimes": ["morning", "afternoon"],
    "improvementSuggestions": [
      "Expand search radius",
      "Consider different categories"
    ]
  },
  "trends": {
    "weeklyMatches": 25,
    "monthlyGrowth": 0.15
  }
}
```

### 5. Get Matching Statistics
**GET** `/matching/stats`

Gets matching statistics for the authenticated user.

**Response:**
```json
{
  "totalMatches": 150,
  "successfulMatches": 120,
  "averageMatchScore": 0.82,
  "topCategories": [
    {"category": "VEGETABLES", "count": 45},
    {"category": "FRUITS", "count": 35}
  ],
  "performance": {
    "responseTime": "2.3 seconds",
    "accuracy": 0.88
  }
}
```

### 6. Get Matching History
**GET** `/matching/history`

Gets the user's matching history.

**Response:**
```json
{
  "history": [
    {
      "donationId": "donation123",
      "title": "Fresh Vegetables",
      "matchedAt": "2024-01-15T10:00:00Z",
      "status": "COMPLETED",
      "matchScore": 0.95
    }
  ],
  "totalMatches": 50,
  "page": 1,
  "limit": 10
}
```

### 7. Availability Alerts

#### Get Availability Alerts
**GET** `/matching/availability-alerts`

Gets user's availability alerts.

**Response:**
```json
{
  "alerts": [
    {
      "id": "alert123",
      "categories": ["VEGETABLES", "FRUITS"],
      "maxDistance": 5,
      "isActive": true,
      "createdAt": "2024-01-15T09:00:00Z"
    }
  ]
}
```

#### Create Availability Alert
**POST** `/matching/availability-alerts`

Creates a new availability alert.

**Request Body:**
```json
{
  "categories": ["VEGETABLES", "FRUITS"],
  "maxDistance": 5,
  "isActive": true,
  "notifications": {
    "email": true,
    "push": true,
    "sms": false
  }
}
```

#### Update Availability Alert
**PUT** `/matching/availability-alerts/:alertId`

Updates an existing availability alert.

**Request Body:**
```json
{
  "categories": ["DAIRY", "BAKERY"],
  "maxDistance": 10,
  "isActive": false
}
```

#### Delete Availability Alert
**DELETE** `/matching/availability-alerts/:alertId`

Deletes an availability alert.

### 8. Matching Preferences

#### Get Matching Preferences
**GET** `/matching/preferences`

Gets user's matching preferences.

**Response:**
```json
{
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
}
```

#### Update Matching Preferences
**PUT** `/matching/preferences`

Updates user's matching preferences.

**Request Body:**
```json
{
  "categories": ["VEGETABLES", "FRUITS", "DAIRY"],
  "maxDistance": 15,
  "dietaryRestrictions": ["vegetarian", "vegan"],
  "timePreferences": {
    "morning": true,
    "afternoon": true,
    "evening": false
  }
}
```

#### Reset Matching Preferences
**POST** `/matching/preferences/reset`

Resets matching preferences to defaults.

### 9. Matching Settings

#### Get Matching Settings
**GET** `/matching/settings`

Gets user's matching settings.

**Response:**
```json
{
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
}
```

#### Update Matching Settings
**PUT** `/matching/settings`

Updates user's matching settings.

**Request Body:**
```json
{
  "notifications": {
    "email": true,
    "push": true,
    "sms": false
  },
  "privacy": {
    "showProfile": true,
    "showLocation": false
  }
}
```

### 10. Matching Reports

#### Generate Matching Report
**POST** `/matching/reports/generate`

Generates a matching report for a specific period.

**Request Body:**
```json
{
  "startDate": "2024-01-01T00:00:00Z",
  "endDate": "2024-01-31T23:59:59Z",
  "reportType": "monthly",
  "includeCharts": true,
  "includeDetails": true
}
```

#### Get Matching Reports
**GET** `/matching/reports`

Gets user's matching reports.

**Response:**
```json
{
  "reports": [
    {
      "id": "report123",
      "type": "monthly",
      "period": "2024-01",
      "generatedAt": "2024-02-01T00:00:00Z",
      "downloadUrl": "/reports/download/report123"
    }
  ]
}
```

### 11. Live Matches
**GET** `/matching/live-matches`

Gets real-time live matches.

**Response:**
```json
{
  "liveMatches": [
    {
      "donationId": "donation456",
      "title": "Fresh Bread",
      "category": "BAKERY",
      "distance": 1.2,
      "availableFor": "2 hours",
      "matchScore": 0.92
    }
  ],
  "lastUpdated": "2024-01-15T10:00:00Z"
}
```

### 12. Match Actions

#### Like Match
**POST** `/matching/like/:donationId`

Likes a match.

#### Unlike Match
**DELETE** `/matching/like/:donationId`

Unlikes a match.

#### Save Match
**POST** `/matching/save/:donationId`

Saves a match for later.

#### Unsave Match
**DELETE** `/matching/save/:donationId`

Unsaves a match.

#### Get Saved Matches
**GET** `/matching/saved-matches`

Gets user's saved matches.

### 13. Match Feedback
**POST** `/matching/feedback/:donationId`

Provides feedback on a match.

**Request Body:**
```json
{
  "rating": 5,
  "feedback": "Perfect match!",
  "helpful": true,
  "categories": ["quality", "timing", "location"]
}
```

### 14. Algorithm Improvement
**POST** `/matching/improve`

Improves the matching algorithm based on user feedback.

### 15. Get Matching Suggestions
**GET** `/matching/suggestions`

Gets suggestions for improving matching.

**Response:**
```json
{
  "suggestions": [
    {
      "type": "preference",
      "message": "Consider expanding your search radius",
      "action": "update_preferences"
    }
  ]
}
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Invalid preferences",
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
  "message": "Match not found",
  "error": "Not Found"
}
```

## Test Data

### Smart Match Preferences
```json
{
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
}
```

### Availability Alert
```json
{
  "categories": ["VEGETABLES", "FRUITS"],
  "maxDistance": 5,
  "isActive": true,
  "notifications": {
    "email": true,
    "push": true,
    "sms": false
  }
}
```

## Security Considerations

1. **Authentication Required**: All endpoints require valid JWT tokens
2. **Privacy Protection**: User location and preferences are protected
3. **Rate Limiting**: API calls are rate-limited to prevent abuse
4. **Data Validation**: All input data is validated and sanitized
5. **Algorithm Security**: Matching algorithms are protected from manipulation

## Testing Scenarios

1. **Happy Path**: Get smart matches → Like match → Save match → Provide feedback
2. **Preferences**: Update preferences → Reset preferences → Get recommendations
3. **Alerts**: Create alert → Update alert → Delete alert
4. **Invalid Data**: Test with invalid categories, negative distances, invalid dates
5. **Unauthorized Access**: Test without authentication tokens
6. **Edge Cases**: Test with no matches, empty preferences, maximum limits
