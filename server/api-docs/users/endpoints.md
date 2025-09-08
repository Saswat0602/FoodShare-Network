# Users API Endpoints

## Base URL
```
http://localhost:5500/api/v1/users
```

**All endpoints require authentication**

## Endpoints

### 1. Get User Profile
**GET** `/profile`

Get current user's profile information.

#### Response
```json
{
  "statusCode": 200,
  "message": "Profile retrieved successfully",
  "data": {
    "id": "user_id",
    "email": "user@example.com",
    "role": "DONOR",
    "userType": "INDIVIDUAL",
    "isActive": true,
    "isVerified": true,
    "profile": {
      "firstName": "John",
      "lastName": "Doe",
      "displayName": "John D.",
      "bio": "Food donor helping the community",
      "organizationName": null,
      "contactPerson": null,
      "serviceRadius": 10.0,
      "canReceiveDonations": true,
      "canMakeDonations": true,
      "canVolunteer": false,
      "totalDonations": 5,
      "totalClaims": 2,
      "averageRating": 4.8
    }
  }
}
```

### 2. Update User Profile
**PUT** `/profile`

Update current user's profile information.

#### Request Body
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "displayName": "John D.",
  "bio": "Updated bio",
  "organizationName": "My Organization",
  "contactPerson": "Jane Smith",
  "contactPhone": "+1234567890",
  "contactEmail": "contact@example.com",
  "serviceRadius": 15.0,
  "canReceiveDonations": true,
  "canMakeDonations": true,
  "canVolunteer": true,
  "vehicleType": "car",
  "maxPickupDistance": 25.0
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Profile updated successfully",
  "data": {
    "id": "user_id",
    "profile": {
      "firstName": "John",
      "lastName": "Doe",
      "bio": "Updated bio",
      "organizationName": "My Organization"
    }
  }
}
```

### 3. Get Public Profile
**GET** `/profile/:userId/public`

Get public profile information for a specific user.

#### Response
```json
{
  "statusCode": 200,
  "message": "Public profile retrieved successfully",
  "data": {
    "id": "user_id",
    "role": "DONOR",
    "userType": "INDIVIDUAL",
    "profile": {
      "displayName": "John D.",
      "bio": "Food donor helping the community",
      "organizationName": "My Organization",
      "averageRating": 4.8,
      "totalRatings": 12,
      "totalDonations": 5,
      "totalClaims": 2
    }
  }
}
```

### 4. Get User Analytics
**GET** `/analytics`

Get analytics data for current user.

#### Response
```json
{
  "statusCode": 200,
  "message": "User analytics retrieved successfully",
  "data": {
    "totalDonations": 15,
    "totalClaims": 8,
    "totalVolunteerHours": 25.5,
    "impactScore": 85.2,
    "averageRating": 4.7,
    "totalRatings": 20,
    "monthlyStats": {
      "donations": 3,
      "claims": 2,
      "volunteerHours": 5.0
    },
    "recentActivity": [
      {
        "type": "donation",
        "description": "Donated fresh vegetables",
        "date": "2024-01-15T10:00:00.000Z"
      }
    ]
  }
}
```

### 5. Get User Donations
**GET** `/donations`

Get donations created by current user.

#### Query Parameters
- `status` (optional): Filter by donation status
- `category` (optional): Filter by food category
- `page` (optional): Page number for pagination
- `limit` (optional): Number of items per page

#### Response
```json
{
  "statusCode": 200,
  "message": "User donations retrieved successfully",
  "data": {
    "donations": [
      {
        "id": "donation_id",
        "title": "Fresh Organic Apples",
        "description": "Fresh organic apples from local farm",
        "category": "FRUITS_VEGETABLES",
        "quantity": 10,
        "unit": "kg",
        "status": "ACTIVE",
        "urgency": "MEDIUM",
        "isFree": true,
        "createdAt": "2024-01-15T10:00:00.000Z",
        "availableUntil": "2024-01-16T18:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 15,
      "totalPages": 2
    }
  }
}
```

### 6. Get User Claims
**GET** `/claims`

Get claims made by current user.

#### Query Parameters
- `status` (optional): Filter by claim status
- `page` (optional): Page number for pagination
- `limit` (optional): Number of items per page

#### Response
```json
{
  "statusCode": 200,
  "message": "User claims retrieved successfully",
  "data": {
    "claims": [
      {
        "id": "claim_id",
        "donation": {
          "id": "donation_id",
          "title": "Fresh Organic Apples",
          "donor": {
            "displayName": "John D."
          }
        },
        "status": "CONFIRMED",
        "requestedQuantity": 5,
        "confirmedQuantity": 5,
        "scheduledPickupTime": "2024-01-16T14:00:00.000Z",
        "createdAt": "2024-01-15T12:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 8,
      "totalPages": 1
    }
  }
}
```

### 7. Get User Addresses
**GET** `/addresses`

Get all addresses for current user.

#### Response
```json
{
  "statusCode": 200,
  "message": "User addresses retrieved successfully",
  "data": [
    {
      "id": "address_id",
      "type": "primary",
      "label": "Home",
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "postalCode": "10001",
      "latitude": 40.7589,
      "longitude": -73.9851,
      "isDefault": true
    }
  ]
}
```

### 8. Add Address
**POST** `/addresses`

Add a new address for current user.

#### Request Body
```json
{
  "type": "primary",
  "label": "Home",
  "street": "123 Main Street",
  "city": "New York",
  "state": "NY",
  "country": "USA",
  "postalCode": "10001",
  "latitude": 40.7589,
  "longitude": -73.9851,
  "landmark": "Near Central Park",
  "instructions": "Ring doorbell twice",
  "isDefault": true
}
```

#### Response
```json
{
  "statusCode": 201,
  "message": "Address added successfully",
  "data": {
    "id": "address_id",
    "type": "primary",
    "label": "Home",
    "street": "123 Main Street",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postalCode": "10001",
    "latitude": 40.7589,
    "longitude": -73.9851,
    "isDefault": true
  }
}
```

### 9. Update Address
**PUT** `/addresses/:addressId`

Update an existing address.

#### Request Body
```json
{
  "label": "Updated Home",
  "street": "456 Updated Street",
  "city": "New York",
  "state": "NY",
  "country": "USA",
  "postalCode": "10002",
  "latitude": 40.7614,
  "longitude": -73.9776,
  "instructions": "Updated instructions"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Address updated successfully",
  "data": {
    "id": "address_id",
    "label": "Updated Home",
    "street": "456 Updated Street",
    "city": "New York",
    "state": "NY",
    "country": "USA",
    "postalCode": "10002",
    "latitude": 40.7614,
    "longitude": -73.9776
  }
}
```

### 10. Delete Address
**DELETE** `/addresses/:addressId`

Delete an address.

#### Response
```json
{
  "statusCode": 200,
  "message": "Address deleted successfully"
}
```

### 11. Get User Achievements
**GET** `/achievements`

Get achievements for current user.

#### Response
```json
{
  "statusCode": 200,
  "message": "User achievements retrieved successfully",
  "data": [
    {
      "id": "achievement_id",
      "type": "DONATION_MILESTONE",
      "title": "First Donation",
      "description": "Made your first donation",
      "icon": "trophy",
      "points": 100,
      "unlockedAt": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

### 12. Get User Badges
**GET** `/badges`

Get badges for current user.

#### Response
```json
{
  "statusCode": 200,
  "message": "User badges retrieved successfully",
  "data": [
    {
      "id": "badge_id",
      "type": "FIRST_DONATION",
      "title": "First Donation",
      "description": "Made your first donation",
      "icon": "star",
      "color": "gold",
      "earnedAt": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

### 13. Get Available Roles
**GET** `/roles/available`

Get available roles for current user to change to.

#### Response
```json
{
  "statusCode": 200,
  "message": "Available roles retrieved successfully",
  "data": {
    "currentRole": "DONOR",
    "availableRoles": [
      {
        "role": "BOTH",
        "description": "Can both donate and receive food",
        "canChange": true
      }
    ]
  }
}
```

### 14. Change User Role
**PUT** `/roles/change`

Change current user's role.

#### Request Body
```json
{
  "newRole": "BOTH"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Role changed successfully",
  "data": {
    "user": {
      "id": "user_id",
      "role": "BOTH",
      "userType": "INDIVIDUAL"
    }
  }
}
```

### 15. Get User Streaks
**GET** `/streaks`

Get streaks for current user.

#### Response
```json
{
  "statusCode": 200,
  "message": "User streaks retrieved successfully",
  "data": [
    {
      "id": "streak_id",
      "type": "donation",
      "currentStreak": 5,
      "longestStreak": 10,
      "lastActivityDate": "2024-01-15T10:00:00.000Z",
      "startDate": "2024-01-10T10:00:00.000Z"
    }
  ]
}
```

### 16. Follow User
**POST** `/follow/:userId`

Follow another user.

#### Response
```json
{
  "statusCode": 200,
  "message": "User followed successfully"
}
```

### 17. Unfollow User
**DELETE** `/follow/:userId`

Unfollow a user.

#### Response
```json
{
  "statusCode": 200,
  "message": "User unfollowed successfully"
}
```

### 18. Get Followers
**GET** `/followers`

Get followers of current user.

#### Response
```json
{
  "statusCode": 200,
  "message": "Followers retrieved successfully",
  "data": [
    {
      "id": "follower_id",
      "follower": {
        "id": "user_id",
        "displayName": "Jane D.",
        "profile": {
          "avatar": "avatar_url"
        }
      },
      "createdAt": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

### 19. Get Following
**GET** `/following`

Get users that current user is following.

#### Response
```json
{
  "statusCode": 200,
  "message": "Following retrieved successfully",
  "data": [
    {
      "id": "following_id",
      "following": {
        "id": "user_id",
        "displayName": "John D.",
        "profile": {
          "avatar": "avatar_url"
        }
      },
      "createdAt": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

### 20. Get User Preferences
**GET** `/preferences`

Get user preferences.

#### Response
```json
{
  "statusCode": 200,
  "message": "User preferences retrieved successfully",
  "data": {
    "pushNotifications": true,
    "emailNotifications": true,
    "smsNotifications": false,
    "newDonations": true,
    "donationUpdates": true,
    "claimUpdates": true,
    "pickupReminders": true,
    "ratingNotifications": true,
    "achievementNotifications": true,
    "socialNotifications": true,
    "profileVisibility": "public",
    "showLocation": true,
    "showContactInfo": false,
    "allowMessages": true,
    "language": "en",
    "theme": "light",
    "fontSize": "medium",
    "autoRefresh": true,
    "quietHoursEnabled": false
  }
}
```

### 21. Update User Preferences
**PUT** `/preferences`

Update user preferences.

#### Request Body
```json
{
  "pushNotifications": true,
  "emailNotifications": false,
  "smsNotifications": true,
  "newDonations": true,
  "donationUpdates": true,
  "claimUpdates": true,
  "pickupReminders": true,
  "ratingNotifications": true,
  "achievementNotifications": true,
  "socialNotifications": false,
  "profileVisibility": "friends",
  "showLocation": false,
  "showContactInfo": true,
  "allowMessages": true,
  "language": "en",
  "theme": "dark",
  "fontSize": "large",
  "autoRefresh": true,
  "quietHoursEnabled": true,
  "quietHoursStart": "22:00",
  "quietHoursEnd": "08:00"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "User preferences updated successfully"
}
```

### 22. Get Dietary Preferences
**GET** `/dietary-preferences`

Get user's dietary preferences.

#### Response
```json
{
  "statusCode": 200,
  "message": "Dietary preferences retrieved successfully",
  "data": {
    "isVegetarian": false,
    "isVegan": false,
    "isGlutenFree": true,
    "isDairyFree": false,
    "isNutFree": false,
    "allergens": ["gluten"],
    "healthGoals": ["maintenance"],
    "preferOrganic": true,
    "preferLocal": true,
    "preferFresh": true,
    "notes": "Gluten intolerant"
  }
}
```

### 23. Update Dietary Preferences
**PUT** `/dietary-preferences`

Update user's dietary preferences.

#### Request Body
```json
{
  "isVegetarian": true,
  "isVegan": false,
  "isGlutenFree": true,
  "isDairyFree": false,
  "isNutFree": false,
  "allergens": ["gluten", "nuts"],
  "healthGoals": ["weight_loss", "maintenance"],
  "preferOrganic": true,
  "preferLocal": true,
  "preferFresh": true,
  "notes": "Vegetarian with gluten and nut allergies"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Dietary preferences updated successfully"
}
```

### 24. Get Impact Stats
**GET** `/impact-stats`

Get user's impact statistics.

#### Query Parameters
- `days` (optional): Number of days to include (default: 30)

#### Response
```json
{
  "statusCode": 200,
  "message": "Impact stats retrieved successfully",
  "data": {
    "totalDonations": 15,
    "totalClaims": 8,
    "totalVolunteerHours": 25.5,
    "carbonSaved": 45.2,
    "moneySaved": 125.50,
    "peopleHelped": 32,
    "dailyStats": [
      {
        "date": "2024-01-15",
        "donationsMade": 1,
        "donationsReceived": 0,
        "claimsMade": 1,
        "claimsReceived": 0,
        "volunteerHours": 2.0,
        "carbonSaved": 3.2,
        "moneySaved": 8.50,
        "peopleHelped": 2
      }
    ]
  }
}
```

### 25. Upload Avatar
**POST** `/avatar`

Upload user avatar.

#### Request Body
```json
{
  "avatar": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..."
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Avatar uploaded successfully",
  "data": {
    "avatar": "https://example.com/avatars/user_avatar.jpg"
  }
}
```

### 26. Get Social Feed
**GET** `/social-feed`

Get social feed for current user.

#### Query Parameters
- `page` (optional): Page number for pagination
- `limit` (optional): Number of items per page

#### Response
```json
{
  "statusCode": 200,
  "message": "Social feed retrieved successfully",
  "data": {
    "posts": [
      {
        "id": "post_id",
        "user": {
          "id": "user_id",
          "displayName": "John D.",
          "avatar": "avatar_url"
        },
        "type": "donation",
        "content": "Just donated fresh vegetables to the community!",
        "createdAt": "2024-01-15T10:00:00.000Z",
        "likes": 5,
        "comments": 2
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```

### 27. Get User Stats
**GET** `/me/stats`

Get comprehensive user statistics.

#### Response
```json
{
  "statusCode": 200,
  "message": "User stats retrieved successfully",
  "data": {
    "profile": {
      "totalDonations": 15,
      "totalClaims": 8,
      "totalVolunteerHours": 25.5,
      "averageRating": 4.7,
      "totalRatings": 20
    },
    "achievements": {
      "totalAchievements": 5,
      "totalBadges": 8,
      "totalPoints": 1250
    },
    "social": {
      "followers": 25,
      "following": 15,
      "mutualConnections": 8
    },
    "impact": {
      "carbonSaved": 45.2,
      "moneySaved": 125.50,
      "peopleHelped": 32
    }
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": "Validation failed",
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

### 403 Forbidden
```json
{
  "statusCode": 403,
  "message": "Forbidden",
  "error": "Forbidden"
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

## Testing Tips

1. **Authentication**: Ensure all requests include valid JWT token
2. **Role Testing**: Test with different user roles (DONOR, RECIPIENT, VOLUNTEER, ADMIN, BOTH)
3. **Validation**: Test with invalid data to verify validation rules
4. **Pagination**: Test pagination with different page and limit values
5. **Social Features**: Test follow/unfollow functionality
6. **Preferences**: Test notification and privacy preferences
7. **File Uploads**: Test avatar upload with different image formats
8. **Analytics**: Test analytics endpoints with different time ranges
