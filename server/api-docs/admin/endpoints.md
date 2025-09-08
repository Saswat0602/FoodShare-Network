# Admin API Endpoints

## Base URL
```
http://localhost:5500/api/v1/admin
```

**All endpoints require admin authentication and admin role**

## Endpoints

### 1. Get Dashboard Statistics
**GET** `/dashboard`

Get admin dashboard statistics.

#### Response
```json
{
  "statusCode": 200,
  "message": "Dashboard statistics retrieved successfully",
  "data": {
    "overview": {
      "totalUsers": 1500,
      "activeUsers": 1200,
      "newUsersToday": 25,
      "totalDonations": 5000,
      "activeDonations": 150,
      "totalClaims": 4000,
      "pendingClaims": 50,
      "totalRatings": 2000,
      "averageRating": 4.7
    },
    "recentActivity": [
      {
        "type": "user_registration",
        "description": "New user registered",
        "timestamp": "2024-01-15T10:00:00.000Z",
        "userId": "user_id"
      }
    ],
    "systemHealth": {
      "status": "healthy",
      "uptime": "99.9%",
      "responseTime": "150ms",
      "databaseStatus": "connected",
      "storageStatus": "available"
    }
  }
}
```

### 2. Get User Management Data
**GET** `/users`

Get user management data with filtering and pagination.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `role` (optional): Filter by user role
- `userType` (optional): Filter by user type
- `status` (optional): Filter by user status
- `search` (optional): Search in name, email, or organization
- `sortBy` (optional): Sort field (createdAt, lastLoginAt, email)
- `sortOrder` (optional): Sort order (asc, desc)

#### Response
```json
{
  "statusCode": 200,
  "message": "User management data retrieved successfully",
  "data": {
    "users": [
      {
        "id": "user_id",
        "email": "user@example.com",
        "role": "DONOR",
        "userType": "INDIVIDUAL",
        "isActive": true,
        "isVerified": true,
        "verificationStatus": "VERIFIED",
        "profile": {
          "firstName": "John",
          "lastName": "Doe",
          "organizationName": null,
          "averageRating": 4.8
        },
        "loginCount": 25,
        "isSuspended": false,
        "apiUsageCount": 150,
        "lastApiCallAt": "2024-01-15T10:00:00.000Z",
        "createdAt": "2024-01-01T10:00:00.000Z",
        "lastLoginAt": "2024-01-15T09:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 1500,
      "totalPages": 150
    },
    "filters": {
      "roles": ["DONOR", "RECIPIENT", "VOLUNTEER", "ADMIN", "BOTH"],
      "userTypes": ["INDIVIDUAL", "RESTAURANT", "NGO", "CHARITY_ORGANIZATION"],
      "statuses": ["active", "inactive", "suspended", "deleted"]
    }
  }
}
```

### 3. Update User Status
**PUT** `/users/:id/status`

Update user status (suspend, activate, etc.).

#### Request Body
```json
{
  "isActive": false,
  "isSuspended": true,
  "suspensionReason": "Violation of terms of service",
  "suspensionEndsAt": "2024-02-15T10:00:00.000Z"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "User status updated successfully",
  "data": {
    "user": {
      "id": "user_id",
      "isActive": false,
      "isSuspended": true,
      "suspensionReason": "Violation of terms of service",
      "suspensionEndsAt": "2024-02-15T10:00:00.000Z",
      "updatedAt": "2024-01-15T10:00:00.000Z"
    }
  }
}
```

### 4. Delete User
**DELETE** `/users/:id`

Delete a user (soft delete).

#### Response
```json
{
  "statusCode": 200,
  "message": "User deleted successfully",
  "data": {
    "user": {
      "id": "user_id",
      "deletedAt": "2024-01-15T10:00:00.000Z",
      "deletedBy": "admin_user_id"
    }
  }
}
```

### 5. Get System Settings
**GET** `/settings`

Get system settings.

#### Response
```json
{
  "statusCode": 200,
  "message": "System settings retrieved successfully",
  "data": {
    "settings": [
      {
        "key": "max_donation_quantity",
        "value": "100",
        "dataType": "number",
        "category": "donations",
        "description": "Maximum quantity for a single donation",
        "isPublic": false
      },
      {
        "key": "donation_expiry_hours",
        "value": "24",
        "dataType": "number",
        "category": "donations",
        "description": "Default expiry time for donations in hours",
        "isPublic": true
      }
    ]
  }
}
```

### 6. Update System Setting
**PUT** `/settings/:key`

Update a system setting.

#### Request Body
```json
{
  "value": "48"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "System setting updated successfully",
  "data": {
    "setting": {
      "key": "donation_expiry_hours",
      "value": "48",
      "updatedAt": "2024-01-15T10:00:00.000Z"
    }
  }
}
```

### 7. Get Moderation Queue
**GET** `/moderation`

Get items in moderation queue.

#### Response
```json
{
  "statusCode": 200,
  "message": "Moderation queue retrieved successfully",
  "data": {
    "pendingItems": [
      {
        "id": "item_id",
        "type": "donation",
        "title": "Fresh Organic Apples",
        "reportedBy": "user_id",
        "reason": "Inappropriate content",
        "status": "PENDING",
        "createdAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "totalPending": 15
  }
}
```

### 8. Get Analytics
**GET** `/analytics`

Get comprehensive analytics.

#### Query Parameters
- `days` (optional): Number of days to include (default: 30)

#### Response
```json
{
  "statusCode": 200,
  "message": "Analytics retrieved successfully",
  "data": {
    "userAnalytics": {
      "totalUsers": 1500,
      "newUsers": 25,
      "activeUsers": 1200,
      "userGrowth": 0.15,
      "userRetention": 0.85
    },
    "donationAnalytics": {
      "totalDonations": 5000,
      "activeDonations": 150,
      "completedDonations": 4500,
      "expiredDonations": 300,
      "cancelledDonations": 50,
      "donationGrowth": 0.20
    },
    "claimAnalytics": {
      "totalClaims": 4000,
      "pendingClaims": 50,
      "completedClaims": 3200,
      "cancelledClaims": 400,
      "claimSuccessRate": 0.80
    },
    "ratingAnalytics": {
      "totalRatings": 2000,
      "averageRating": 4.7,
      "ratingDistribution": {
        "5": 1200,
        "4": 600,
        "3": 150,
        "2": 30,
        "1": 20
      }
    }
  }
}
```

### 9. Get User Analytics
**GET** `/analytics/users`

Get detailed user analytics.

#### Query Parameters
- `period` (optional): Time period (default: 30d)

#### Response
```json
{
  "statusCode": 200,
  "message": "User analytics retrieved successfully",
  "data": {
    "overview": {
      "totalUsers": 1500,
      "newUsers": 25,
      "activeUsers": 1200,
      "inactiveUsers": 300,
      "suspendedUsers": 5
    },
    "growth": {
      "dailyGrowth": [5, 8, 12, 15, 20, 18, 25],
      "weeklyGrowth": [150, 175, 200, 225, 250],
      "monthlyGrowth": [1000, 1200, 1400, 1500]
    },
    "retention": {
      "day1": 0.95,
      "day7": 0.85,
      "day30": 0.70,
      "day90": 0.60
    },
    "userTypes": {
      "INDIVIDUAL": 800,
      "RESTAURANT": 300,
      "NGO": 200,
      "CHARITY_ORGANIZATION": 150,
      "OTHER": 50
    },
    "roles": {
      "DONOR": 600,
      "RECIPIENT": 500,
      "VOLUNTEER": 200,
      "BOTH": 150,
      "ADMIN": 50
    }
  }
}
```

### 10. Get Donation Analytics
**GET** `/analytics/donations`

Get detailed donation analytics.

#### Query Parameters
- `period` (optional): Time period (default: 30d)

#### Response
```json
{
  "statusCode": 200,
  "message": "Donation analytics retrieved successfully",
  "data": {
    "overview": {
      "totalDonations": 5000,
      "activeDonations": 150,
      "completedDonations": 4500,
      "expiredDonations": 300,
      "cancelledDonations": 50
    },
    "trends": {
      "dailyDonations": [20, 25, 30, 35, 40, 38, 45],
      "weeklyDonations": [200, 250, 300, 350, 400],
      "monthlyDonations": [1500, 1800, 2100, 2400, 2700]
    },
    "categories": {
      "FRUITS_VEGETABLES": 1500,
      "BAKERY_ITEMS": 1000,
      "DAIRY_PRODUCTS": 800,
      "PREPARED_MEALS": 700,
      "PACKAGED_FOODS": 600,
      "OTHER": 400
    },
    "urgency": {
      "LOW": 1000,
      "MEDIUM": 2500,
      "HIGH": 1200,
      "CRITICAL": 300
    },
    "freeVsPaid": {
      "free": 4000,
      "paid": 1000
    },
    "completionRate": 0.90,
    "averageTimeToClaim": "2.5 hours"
  }
}
```

### 11. Get Geographic Analytics
**GET** `/analytics/geographic`

Get geographic analytics.

#### Response
```json
{
  "statusCode": 200,
  "message": "Geographic analytics retrieved successfully",
  "data": {
    "topCities": [
      {
        "city": "New York",
        "state": "NY",
        "donations": 500,
        "users": 200,
        "claims": 400
      },
      {
        "city": "Los Angeles",
        "state": "CA",
        "donations": 400,
        "users": 150,
        "claims": 320
      }
    ],
    "topStates": [
      {
        "state": "NY",
        "donations": 800,
        "users": 300,
        "claims": 640
      },
      {
        "state": "CA",
        "donations": 600,
        "users": 250,
        "claims": 480
      }
    ],
    "coverage": {
      "totalCities": 150,
      "totalStates": 25,
      "coveragePercentage": 0.75
    }
  }
}
```

### 12. Get Reports Management Data
**GET** `/reports`

Get reports management data.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by report status
- `type` (optional): Filter by report type
- `reporterId` (optional): Filter by reporter ID
- `reportedUserId` (optional): Filter by reported user ID

#### Response
```json
{
  "statusCode": 200,
  "message": "Reports retrieved successfully",
  "data": {
    "reports": [
      {
        "id": "report_id",
        "type": "INAPPROPRIATE_CONTENT",
        "status": "PENDING",
        "title": "Inappropriate donation content",
        "description": "Donation contains inappropriate language",
        "reporter": {
          "id": "reporter_id",
          "displayName": "John D."
        },
        "reportedUser": {
          "id": "reported_user_id",
          "displayName": "Jane R."
        },
        "donation": {
          "id": "donation_id",
          "title": "Fresh Organic Apples"
        },
        "evidence": ["https://example.com/evidence1.jpg"],
        "createdAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

### 13. Update Report Status
**PUT** `/reports/:id`

Update report status.

#### Request Body
```json
{
  "status": "RESOLVED",
  "resolution": "Content reviewed and found to be appropriate. No action needed."
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Report status updated successfully",
  "data": {
    "report": {
      "id": "report_id",
      "status": "RESOLVED",
      "resolution": "Content reviewed and found to be appropriate. No action needed.",
      "resolvedBy": "admin_user_id",
      "resolvedAt": "2024-01-15T10:00:00.000Z"
    }
  }
}
```

### 14. Broadcast System Notification
**POST** `/notifications/broadcast`

Broadcast system notification to all users.

#### Request Body
```json
{
  "title": "System Maintenance",
  "message": "The system will be under maintenance from 2 AM to 4 AM EST",
  "type": "SYSTEM_ANNOUNCEMENT",
  "priority": "HIGH",
  "targetUsers": "all",
  "scheduledFor": "2024-01-16T02:00:00.000Z"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Notification broadcasted successfully",
  "data": {
    "notification": {
      "id": "notification_id",
      "title": "System Maintenance",
      "message": "The system will be under maintenance from 2 AM to 4 AM EST",
      "type": "SYSTEM_ANNOUNCEMENT",
      "priority": "HIGH",
      "targetUsers": "all",
      "scheduledFor": "2024-01-16T02:00:00.000Z",
      "createdAt": "2024-01-15T10:00:00.000Z"
    }
  }
}
```

### 15. Get System Statistics
**GET** `/system/stats`

Get system statistics.

#### Response
```json
{
  "statusCode": 200,
  "message": "System statistics retrieved successfully",
  "data": {
    "system": {
      "uptime": "99.9%",
      "responseTime": "150ms",
      "databaseStatus": "connected",
      "storageStatus": "available",
      "memoryUsage": "75%",
      "cpuUsage": "45%"
    },
    "api": {
      "totalRequests": 100000,
      "requestsPerMinute": 150,
      "errorRate": 0.01,
      "averageResponseTime": "200ms"
    },
    "storage": {
      "totalFiles": 5000,
      "totalSize": "2.5GB",
      "availableSpace": "47.5GB"
    }
  }
}
```

### 16. Export Users Data
**GET** `/export/users`

Export users data.

#### Query Parameters
- `format` (optional): Export format (csv, excel) (default: csv)

#### Response
```json
{
  "statusCode": 200,
  "message": "Users data exported successfully",
  "data": {
    "downloadUrl": "https://example.com/exports/users_2024-01-15.csv",
    "expiresAt": "2024-01-16T10:00:00.000Z",
    "format": "csv",
    "recordCount": 1500
  }
}
```

### 17. Export Donations Data
**GET** `/export/donations`

Export donations data.

#### Query Parameters
- `format` (optional): Export format (csv, excel) (default: csv)
- `period` (optional): Time period for export

#### Response
```json
{
  "statusCode": 200,
  "message": "Donations data exported successfully",
  "data": {
    "downloadUrl": "https://example.com/exports/donations_2024-01-15.csv",
    "expiresAt": "2024-01-16T10:00:00.000Z",
    "format": "csv",
    "recordCount": 5000
  }
}
```

### 18. Get Advanced Dashboard
**GET** `/dashboard/advanced`

Get advanced dashboard with comprehensive analytics.

#### Query Parameters
- `period` (optional): Time period (default: 30d)
- `includePredictions` (optional): Include predictions (default: false)

#### Response
```json
{
  "statusCode": 200,
  "message": "Advanced dashboard retrieved successfully",
  "data": {
    "overview": {
      "totalUsers": 1500,
      "totalDonations": 5000,
      "totalClaims": 4000,
      "totalRatings": 2000,
      "averageRating": 4.7
    },
    "trends": {
      "userGrowth": 0.15,
      "donationGrowth": 0.20,
      "claimGrowth": 0.18,
      "ratingGrowth": 0.12
    },
    "predictions": {
      "nextMonthUsers": 1725,
      "nextMonthDonations": 6000,
      "nextMonthClaims": 4720
    },
    "performance": {
      "systemUptime": 99.9,
      "averageResponseTime": 150,
      "errorRate": 0.01
    }
  }
}
```

### 19. Get Stats Overview
**GET** `/stats/overview`

Get comprehensive platform statistics overview.

#### Response
```json
{
  "statusCode": 200,
  "message": "Stats overview retrieved successfully",
  "data": {
    "users": {
      "total": 1500,
      "active": 1200,
      "newToday": 25,
      "growth": 0.15
    },
    "donations": {
      "total": 5000,
      "active": 150,
      "completed": 4500,
      "expired": 300,
      "cancelled": 50
    },
    "claims": {
      "total": 4000,
      "pending": 50,
      "completed": 3200,
      "cancelled": 400
    },
    "ratings": {
      "total": 2000,
      "average": 4.7,
      "distribution": {
        "5": 1200,
        "4": 600,
        "3": 150,
        "2": 30,
        "1": 20
      }
    },
    "system": {
      "uptime": 99.9,
      "responseTime": 150,
      "errorRate": 0.01
    }
  }
}
```

### 20. Get All Donations (Admin)
**GET** `/donations`

Get all donations with admin filters.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status
- `category` (optional): Filter by category
- `urgency` (optional): Filter by urgency
- `donorId` (optional): Filter by donor ID
- `isFree` (optional): Filter by free/paid
- `createdAfter` (optional): Filter by creation date
- `createdBefore` (optional): Filter by creation date
- `sortBy` (optional): Sort field
- `sortOrder` (optional): Sort order

#### Response
```json
{
  "statusCode": 200,
  "message": "Donations retrieved successfully",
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
        "donor": {
          "id": "user_id",
          "displayName": "John D.",
          "email": "john@example.com"
        },
        "address": {
          "id": "address_id",
          "street": "123 Main Street",
          "city": "New York",
          "state": "NY",
          "country": "USA",
          "postalCode": "10001"
        },
        "viewCount": 15,
        "claimCount": 2,
        "shareCount": 5,
        "createdAt": "2024-01-15T10:00:00.000Z",
        "publishedAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5000,
      "totalPages": 500
    }
  }
}
```

### 21. Delete Donation (Admin)
**DELETE** `/donations/:id`

Delete a donation (admin only).

#### Request Body
```json
{
  "reason": "Violation of terms of service"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Donation deleted successfully",
  "data": {
    "donation": {
      "id": "donation_id",
      "deletedAt": "2024-01-15T10:00:00.000Z",
      "deletedBy": "admin_user_id",
      "deletionReason": "Violation of terms of service"
    }
  }
}
```

### 22. Get All Claims (Admin)
**GET** `/claims`

Get all claims with admin filters.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status
- `claimantId` (optional): Filter by claimant ID
- `donorId` (optional): Filter by donor ID
- `donationId` (optional): Filter by donation ID
- `createdAfter` (optional): Filter by creation date
- `createdBefore` (optional): Filter by creation date
- `sortBy` (optional): Sort field
- `sortOrder` (optional): Sort order

#### Response
```json
{
  "statusCode": 200,
  "message": "Claims retrieved successfully",
  "data": {
    "claims": [
      {
        "id": "claim_id",
        "status": "PENDING",
        "requestedQuantity": 5,
        "preferredPickupTime": "2024-01-16T14:00:00.000Z",
        "donation": {
          "id": "donation_id",
          "title": "Fresh Organic Apples",
          "donor": {
            "id": "donor_id",
            "displayName": "John D."
          }
        },
        "claimant": {
          "id": "claimant_id",
          "displayName": "Jane R.",
          "email": "jane@example.com"
        },
        "createdAt": "2024-01-15T12:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 4000,
      "totalPages": 400
    }
  }
}
```

### 23. Delete Claim (Admin)
**DELETE** `/claims/:id`

Delete a claim (admin only).

#### Request Body
```json
{
  "reason": "Invalid claim"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Claim deleted successfully",
  "data": {
    "claim": {
      "id": "claim_id",
      "deletedAt": "2024-01-15T10:00:00.000Z",
      "deletedBy": "admin_user_id",
      "deletionReason": "Invalid claim"
    }
  }
}
```

### 24. Get All Ratings (Admin)
**GET** `/ratings`

Get all ratings with admin filters.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `type` (optional): Filter by rating type
- `score` (optional): Filter by score
- `fromUserId` (optional): Filter by rater ID
- `toUserId` (optional): Filter by rated user ID
- `isFlagged` (optional): Filter by flagged status
- `createdAfter` (optional): Filter by creation date
- `createdBefore` (optional): Filter by creation date
- `sortBy` (optional): Sort field
- `sortOrder` (optional): Sort order

#### Response
```json
{
  "statusCode": 200,
  "message": "Ratings retrieved successfully",
  "data": {
    "ratings": [
      {
        "id": "rating_id",
        "type": "DONATION_QUALITY",
        "score": 5,
        "review": "Excellent quality, very fresh!",
        "fromUser": {
          "id": "rater_id",
          "displayName": "Mike S."
        },
        "toUser": {
          "id": "rated_user_id",
          "displayName": "John D."
        },
        "donation": {
          "id": "donation_id",
          "title": "Fresh Organic Apples"
        },
        "isPublic": true,
        "isFlagged": false,
        "createdAt": "2024-01-16T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 2000,
      "totalPages": 200
    }
  }
}
```

### 25. Delete Rating (Admin)
**DELETE** `/ratings/:id`

Delete a rating (admin only).

#### Request Body
```json
{
  "reason": "Inappropriate content"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Rating deleted successfully",
  "data": {
    "rating": {
      "id": "rating_id",
      "deletedAt": "2024-01-15T10:00:00.000Z",
      "deletedBy": "admin_user_id",
      "deletionReason": "Inappropriate content"
    }
  }
}
```

### 26. Flag Rating
**PUT** `/ratings/:id/flag`

Flag a rating as inappropriate.

#### Request Body
```json
{
  "flagReason": "Inappropriate language"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Rating flagged successfully",
  "data": {
    "rating": {
      "id": "rating_id",
      "isFlagged": true,
      "flagReason": "Inappropriate language",
      "flaggedBy": "admin_user_id",
      "flaggedAt": "2024-01-15T10:00:00.000Z"
    }
  }
}
```

### 27. Soft Delete User
**DELETE** `/users/:id/soft`

Soft delete a user.

#### Request Body
```json
{
  "reason": "User requested account deletion",
  "retentionPeriod": 30
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "User soft deleted successfully",
  "data": {
    "user": {
      "id": "user_id",
      "deletedAt": "2024-01-15T10:00:00.000Z",
      "deletedBy": "admin_user_id",
      "deletionReason": "User requested account deletion",
      "retentionPeriod": 30,
      "recoveryDeadline": "2024-02-14T10:00:00.000Z"
    }
  }
}
```

### 28. Recover User
**PUT** `/users/:id/recover`

Recover a soft-deleted user.

#### Request Body
```json
{
  "reason": "User requested account recovery"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "User recovered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "deletedAt": null,
      "deletedBy": null,
      "deletionReason": null,
      "recoveredBy": "admin_user_id",
      "recoveredAt": "2024-01-15T10:00:00.000Z",
      "recoveryReason": "User requested account recovery"
    }
  }
}
```

### 29. Get Deleted Users
**GET** `/users/deleted`

Get all soft-deleted users.

#### Query Parameters
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)

#### Response
```json
{
  "statusCode": 200,
  "message": "Deleted users retrieved successfully",
  "data": {
    "users": [
      {
        "id": "user_id",
        "email": "user@example.com",
        "role": "DONOR",
        "userType": "INDIVIDUAL",
        "deletedAt": "2024-01-15T10:00:00.000Z",
        "deletedBy": "admin_user_id",
        "deletionReason": "User requested account deletion",
        "retentionPeriod": 30,
        "recoveryDeadline": "2024-02-14T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

### 30. Perform Bulk Action
**POST** `/bulk-action`

Perform bulk actions on multiple users.

#### Request Body
```json
{
  "action": "suspend",
  "userIds": ["user_id_1", "user_id_2", "user_id_3"],
  "reason": "Violation of terms of service",
  "suspensionEndsAt": "2024-02-15T10:00:00.000Z"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Bulk action completed successfully",
  "data": {
    "action": "suspend",
    "processedUsers": 3,
    "successful": 3,
    "failed": 0,
    "results": [
      {
        "userId": "user_id_1",
        "status": "success",
        "message": "User suspended successfully"
      },
      {
        "userId": "user_id_2",
        "status": "success",
        "message": "User suspended successfully"
      },
      {
        "userId": "user_id_3",
        "status": "success",
        "message": "User suspended successfully"
      }
    ]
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
  "message": "Forbidden - Admin access required",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

## Security Notes

1. **Admin Authentication**: All endpoints require admin JWT token
2. **Role Verification**: Admin role is verified for all requests
3. **Audit Logging**: All admin actions are logged for audit purposes
4. **Rate Limiting**: Admin endpoints have higher rate limits
5. **Data Export**: Exported data has expiration dates for security
6. **Bulk Actions**: Bulk actions are logged and can be audited
7. **Soft Delete**: Users are soft-deleted with recovery options
8. **System Settings**: System settings changes are logged

## Testing Tips

1. **Admin Authentication**: Ensure all requests include valid admin JWT token
2. **Role Testing**: Test with different user roles to verify admin-only access
3. **Bulk Operations**: Test bulk actions with different user sets
4. **Data Export**: Test export functionality with different formats
5. **System Settings**: Test system settings updates and their effects
6. **Analytics**: Test analytics endpoints with different time periods
7. **User Management**: Test user suspension, activation, and deletion
8. **Report Management**: Test report resolution and status updates
9. **Notification Broadcasting**: Test system notification broadcasting
10. **Audit Trail**: Verify that admin actions are properly logged
