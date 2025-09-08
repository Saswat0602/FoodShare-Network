# Donations API Endpoints

## Base URL
```
http://localhost:5500/api/v1/donations
```

## Endpoints

### 1. Create Donation
**POST** `/`

Create a new donation.

**Requires Authentication**

#### Request Body
```json
{
  "title": "Fresh Organic Apples",
  "description": "Fresh organic apples from local farm. Perfect condition, no blemishes.",
  "category": "FRUITS_VEGETABLES",
  "subcategory": "Apples",
  "quantity": 10,
  "unit": "kg",
  "estimatedServings": 20,
  "expiryDate": "2024-12-31T23:59:59.000Z",
  "bestBefore": "2024-12-25T23:59:59.000Z",
  "freshness": "fresh",
  "allergens": [],
  "dietaryInfo": ["organic", "fresh"],
  "ingredients": "Organic apples",
  "addressId": "address_id",
  "pickupInstructions": "Available at front desk, ask for Maria",
  "availableFrom": "2024-01-15T08:00:00.000Z",
  "availableUntil": "2024-01-16T18:00:00.000Z",
  "urgency": "MEDIUM",
  "isPublic": true,
  "requiresTransport": false,
  "requiresRefrigeration": false,
  "specialRequirements": "Handle with care",
  "isFree": true,
  "price": null,
  "currency": "USD",
  "paymentMethod": null,
  "negotiable": false,
  "targetRecipients": ["individuals", "ngos", "charities"],
  "priorityRecipients": ["ngos"]
}
```

#### Response
```json
{
  "statusCode": 201,
  "message": "Donation created successfully",
  "data": {
    "id": "donation_id",
    "title": "Fresh Organic Apples",
    "description": "Fresh organic apples from local farm. Perfect condition, no blemishes.",
    "category": "FRUITS_VEGETABLES",
    "subcategory": "Apples",
    "quantity": 10,
    "unit": "kg",
    "estimatedServings": 20,
    "expiryDate": "2024-12-31T23:59:59.000Z",
    "bestBefore": "2024-12-25T23:59:59.000Z",
    "freshness": "fresh",
    "allergens": [],
    "dietaryInfo": ["organic", "fresh"],
    "ingredients": "Organic apples",
    "pickupInstructions": "Available at front desk, ask for Maria",
    "availableFrom": "2024-01-15T08:00:00.000Z",
    "availableUntil": "2024-01-16T18:00:00.000Z",
    "status": "ACTIVE",
    "urgency": "MEDIUM",
    "isPublic": true,
    "requiresTransport": false,
    "requiresRefrigeration": false,
    "specialRequirements": "Handle with care",
    "isFree": true,
    "price": null,
    "currency": "USD",
    "paymentMethod": null,
    "negotiable": false,
    "targetRecipients": ["individuals", "ngos", "charities"],
    "priorityRecipients": ["ngos"],
    "donor": {
      "id": "user_id",
      "displayName": "John D.",
      "profile": {
        "avatar": "avatar_url"
      }
    },
    "address": {
      "id": "address_id",
      "street": "123 Main Street",
      "city": "New York",
      "state": "NY",
      "country": "USA",
      "postalCode": "10001",
      "latitude": 40.7589,
      "longitude": -73.9851
    },
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z"
  }
}
```

### 2. Get All Donations
**GET** `/`

Get donations with comprehensive filtering and cursor-based pagination.

#### Query Parameters
- `limit` (optional): Number of items per page (default: 10)
- `cursor` (optional): Cursor for pagination
- `category` (optional): Filter by food category
- `subcategory` (optional): Filter by subcategory
- `urgency` (optional): Filter by urgency level
- `status` (optional): Filter by donation status
- `isFree` (optional): Filter by free/paid donations
- `expiryStatus` (optional): Filter by expiry status (expired/not_expired/expiring_soon)
- `targetRecipients` (optional): Filter by target recipients
- `dietaryInfo` (optional): Filter by dietary information
- `allergens` (optional): Filter by allergens
- `search` (optional): Search in title and description
- `sortBy` (optional): Sort field (publishedAt, expiryDate, urgency, distance)
- `sortOrder` (optional): Sort order (asc, desc)
- `latitude` (optional): Latitude for location-based filtering
- `longitude` (optional): Longitude for location-based filtering
- `radius` (optional): Radius in kilometers (default: 10)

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
        "subcategory": "Apples",
        "quantity": 10,
        "unit": "kg",
        "estimatedServings": 20,
        "expiryDate": "2024-12-31T23:59:59.000Z",
        "freshness": "fresh",
        "allergens": [],
        "dietaryInfo": ["organic", "fresh"],
        "pickupInstructions": "Available at front desk",
        "availableFrom": "2024-01-15T08:00:00.000Z",
        "availableUntil": "2024-01-16T18:00:00.000Z",
        "status": "ACTIVE",
        "urgency": "MEDIUM",
        "isPublic": true,
        "requiresTransport": false,
        "requiresRefrigeration": false,
        "isFree": true,
        "targetRecipients": ["individuals", "ngos", "charities"],
        "donor": {
          "id": "user_id",
          "displayName": "John D.",
          "profile": {
            "avatar": "avatar_url",
            "averageRating": 4.8
          }
        },
        "address": {
          "id": "address_id",
          "street": "123 Main Street",
          "city": "New York",
          "state": "NY",
          "country": "USA",
          "postalCode": "10001",
          "latitude": 40.7589,
          "longitude": -73.9851
        },
        "images": [
          {
            "id": "image_id",
            "imageUrl": "https://example.com/images/apples1.jpg",
            "thumbnailUrl": "https://example.com/thumbnails/apples1_thumb.jpg",
            "altText": "Fresh organic apples",
            "order": 1
          }
        ],
        "viewCount": 15,
        "claimCount": 2,
        "shareCount": 5,
        "matchScore": 0.95,
        "createdAt": "2024-01-15T10:00:00.000Z",
        "publishedAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "pagination": {
      "limit": 10,
      "hasNextPage": true,
      "nextCursor": "cursor_string",
      "total": 150
    }
  }
}
```

### 3. Find Nearby Donations
**GET** `/nearby`

Find donations within a specified radius.

#### Query Parameters
- `latitude` (required): Latitude coordinate
- `longitude` (required): Longitude coordinate
- `radius` (optional): Radius in kilometers (default: 10)
- All other parameters from Get All Donations

#### Response
```json
{
  "statusCode": 200,
  "message": "Nearby donations retrieved successfully",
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
          "profile": {
            "avatar": "avatar_url"
          }
        },
        "address": {
          "id": "address_id",
          "street": "123 Main Street",
          "city": "New York",
          "state": "NY",
          "country": "USA",
          "postalCode": "10001",
          "latitude": 40.7589,
          "longitude": -73.9851
        },
        "distance": 2.5,
        "createdAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "pagination": {
      "limit": 10,
      "hasNextPage": false,
      "nextCursor": null,
      "total": 5
    }
  }
}
```

### 4. Get Smart Matches
**GET** `/smart-matches`

Get smart matches for user based on preferences and user type.

**Requires Authentication**

#### Query Parameters
- `category` (optional): Preferred category
- `urgency` (optional): Preferred urgency level
- `maxDistance` (optional): Maximum distance in kilometers
- `dietaryRestrictions` (optional): Dietary restrictions
- `allergens` (optional): Allergens to avoid

#### Response
```json
{
  "statusCode": 200,
  "message": "Smart matches retrieved successfully",
  "data": {
    "matches": [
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
        "matchScore": 0.95,
        "matchReasons": [
          "Matches your dietary preferences",
          "Within your preferred distance",
          "High urgency matches your needs"
        ],
        "donor": {
          "id": "user_id",
          "displayName": "John D.",
          "profile": {
            "avatar": "avatar_url",
            "averageRating": 4.8
          }
        },
        "address": {
          "id": "address_id",
          "street": "123 Main Street",
          "city": "New York",
          "state": "NY",
          "country": "USA",
          "postalCode": "10001",
          "latitude": 40.7589,
          "longitude": -73.9851
        },
        "distance": 2.5,
        "createdAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "totalMatches": 5,
    "userPreferences": {
      "preferredCategories": ["FRUITS_VEGETABLES", "BAKERY_ITEMS"],
      "maxDistance": 10,
      "dietaryRestrictions": ["vegetarian"],
      "allergens": ["nuts"]
    }
  }
}
```

### 5. Get Donation Trends
**GET** `/trends`

Get donation trends.

#### Query Parameters
- `timeframe` (optional): Timeframe for trends (default: 7d)

#### Response
```json
{
  "statusCode": 200,
  "message": "Donation trends retrieved successfully",
  "data": {
    "timeframe": "7d",
    "trends": {
      "totalDonations": 150,
      "totalClaims": 120,
      "completionRate": 0.8,
      "averageRating": 4.7,
      "categoryBreakdown": {
        "FRUITS_VEGETABLES": 45,
        "BAKERY_ITEMS": 30,
        "DAIRY_PRODUCTS": 25,
        "PREPARED_MEALS": 20,
        "PACKAGED_FOODS": 15,
        "OTHER": 15
      },
      "urgencyBreakdown": {
        "LOW": 30,
        "MEDIUM": 80,
        "HIGH": 35,
        "CRITICAL": 5
      },
      "dailyStats": [
        {
          "date": "2024-01-15",
          "donations": 25,
          "claims": 20,
          "completions": 18
        }
      ]
    }
  }
}
```

### 6. Get Donation Statistics
**GET** `/stats`

Get donation statistics.

#### Response
```json
{
  "statusCode": 200,
  "message": "Donation statistics retrieved successfully",
  "data": {
    "totalDonations": 1500,
    "activeDonations": 150,
    "completedDonations": 1200,
    "expiredDonations": 100,
    "cancelledDonations": 50,
    "totalClaims": 1200,
    "completedClaims": 960,
    "pendingClaims": 120,
    "cancelledClaims": 120,
    "averageRating": 4.7,
    "totalRatings": 500,
    "categoryStats": {
      "FRUITS_VEGETABLES": 450,
      "BAKERY_ITEMS": 300,
      "DAIRY_PRODUCTS": 250,
      "PREPARED_MEALS": 200,
      "PACKAGED_FOODS": 150,
      "OTHER": 150
    },
    "urgencyStats": {
      "LOW": 300,
      "MEDIUM": 800,
      "HIGH": 350,
      "CRITICAL": 50
    },
    "freeVsPaid": {
      "free": 1200,
      "paid": 300
    }
  }
}
```

### 7. Search Donations
**GET** `/search`

Search donations with advanced filters.

#### Query Parameters
- `query` (optional): Search query
- `category` (optional): Filter by category
- `subcategory` (optional): Filter by subcategory
- `urgency` (optional): Filter by urgency
- `status` (optional): Filter by status
- `isFree` (optional): Filter by free/paid
- `expiryStatus` (optional): Filter by expiry status
- `targetRecipients` (optional): Filter by target recipients
- `dietaryInfo` (optional): Filter by dietary info
- `allergens` (optional): Filter by allergens
- `latitude` (optional): Latitude for location search
- `longitude` (optional): Longitude for location search
- `radius` (optional): Radius in kilometers
- `sortBy` (optional): Sort field
- `sortOrder` (optional): Sort order
- `page` (optional): Page number
- `limit` (optional): Items per page

#### Response
```json
{
  "statusCode": 200,
  "message": "Donation search results",
  "data": {
    "donations": [
      {
        "id": "donation_id",
        "title": "Fresh Organic Apples",
        "description": "Fresh organic apples from local farm",
        "category": "FRUITS_VEGETABLES",
        "subcategory": "Apples",
        "quantity": 10,
        "unit": "kg",
        "status": "ACTIVE",
        "urgency": "MEDIUM",
        "isFree": true,
        "donor": {
          "id": "user_id",
          "displayName": "John D.",
          "profile": {
            "avatar": "avatar_url"
          }
        },
        "address": {
          "id": "address_id",
          "street": "123 Main Street",
          "city": "New York",
          "state": "NY",
          "country": "USA",
          "postalCode": "10001",
          "latitude": 40.7589,
          "longitude": -73.9851
        },
        "createdAt": "2024-01-15T10:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    },
    "searchMetadata": {
      "query": "organic apples",
      "filters": {
        "category": "FRUITS_VEGETABLES",
        "isFree": true
      },
      "totalResults": 25,
      "searchTime": 0.15
    }
  }
}
```

### 8. Get My Donations
**GET** `/my-donations`

Get donations created by current user.

**Requires Authentication**

#### Query Parameters
- `status` (optional): Filter by status
- `category` (optional): Filter by category
- `page` (optional): Page number
- `limit` (optional): Items per page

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
        "subcategory": "Apples",
        "quantity": 10,
        "unit": "kg",
        "status": "ACTIVE",
        "urgency": "MEDIUM",
        "isFree": true,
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
      "total": 15,
      "totalPages": 2
    }
  }
}
```

### 9. Get Donation by ID
**GET** `/:id`

Get a specific donation by ID.

#### Response
```json
{
  "statusCode": 200,
  "message": "Donation retrieved successfully",
  "data": {
    "id": "donation_id",
    "title": "Fresh Organic Apples",
    "description": "Fresh organic apples from local farm. Perfect condition, no blemishes.",
    "category": "FRUITS_VEGETABLES",
    "subcategory": "Apples",
    "quantity": 10,
    "unit": "kg",
    "estimatedServings": 20,
    "expiryDate": "2024-12-31T23:59:59.000Z",
    "bestBefore": "2024-12-25T23:59:59.000Z",
    "freshness": "fresh",
    "allergens": [],
    "dietaryInfo": ["organic", "fresh"],
    "ingredients": "Organic apples",
    "pickupInstructions": "Available at front desk, ask for Maria",
    "availableFrom": "2024-01-15T08:00:00.000Z",
    "availableUntil": "2024-01-16T18:00:00.000Z",
    "status": "ACTIVE",
    "urgency": "MEDIUM",
    "isPublic": true,
    "requiresTransport": false,
    "requiresRefrigeration": false,
    "specialRequirements": "Handle with care",
    "isFree": true,
    "price": null,
    "currency": "USD",
    "paymentMethod": null,
    "negotiable": false,
    "targetRecipients": ["individuals", "ngos", "charities"],
    "priorityRecipients": ["ngos"],
    "donor": {
      "id": "user_id",
      "displayName": "John D.",
      "profile": {
        "avatar": "avatar_url",
        "bio": "Food donor helping the community",
        "averageRating": 4.8,
        "totalRatings": 25
      }
    },
    "address": {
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
      "landmark": "Near Central Park",
      "instructions": "Ring doorbell twice"
    },
    "images": [
      {
        "id": "image_id",
        "imageUrl": "https://example.com/images/apples1.jpg",
        "thumbnailUrl": "https://example.com/thumbnails/apples1_thumb.jpg",
        "altText": "Fresh organic apples",
        "order": 1
      }
    ],
    "claims": [
      {
        "id": "claim_id",
        "status": "PENDING",
        "requestedQuantity": 5,
        "preferredPickupTime": "2024-01-16T14:00:00.000Z",
        "createdAt": "2024-01-15T12:00:00.000Z",
        "claimant": {
          "id": "claimant_id",
          "displayName": "Jane R.",
          "profile": {
            "avatar": "avatar_url"
          }
        }
      }
    ],
    "ratings": [
      {
        "id": "rating_id",
        "score": 5,
        "review": "Excellent quality, very fresh!",
        "createdAt": "2024-01-16T10:00:00.000Z",
        "fromUser": {
          "id": "rater_id",
          "displayName": "Mike S."
        }
      }
    ],
    "viewCount": 15,
    "claimCount": 2,
    "shareCount": 5,
    "matchScore": 0.95,
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:00:00.000Z",
    "publishedAt": "2024-01-15T10:00:00.000Z"
  }
}
```

### 10. Update Donation
**PUT** `/:id`

Update a donation.

**Requires Authentication** (Only the donor can update)

#### Request Body
```json
{
  "title": "Updated Fresh Organic Apples",
  "description": "Updated description",
  "quantity": 8,
  "urgency": "HIGH",
  "availableUntil": "2024-01-17T18:00:00.000Z",
  "specialRequirements": "Updated requirements"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Donation updated successfully",
  "data": {
    "id": "donation_id",
    "title": "Updated Fresh Organic Apples",
    "description": "Updated description",
    "quantity": 8,
    "urgency": "HIGH",
    "availableUntil": "2024-01-17T18:00:00.000Z",
    "specialRequirements": "Updated requirements",
    "updatedAt": "2024-01-15T11:00:00.000Z"
  }
}
```

### 11. Delete Donation
**DELETE** `/:id`

Delete a donation.

**Requires Authentication** (Only the donor can delete)

#### Response
```json
{
  "statusCode": 200,
  "message": "Donation deleted successfully"
}
```

### 12. Upload Images
**POST** `/:id/upload-images`

Upload images for a donation.

**Requires Authentication** (Only the donor can upload)

#### Request Body
Form data with multiple image files.

#### Response
```json
{
  "statusCode": 200,
  "message": "Images uploaded successfully",
  "data": {
    "images": [
      {
        "id": "image_id",
        "imageUrl": "https://example.com/images/apples1.jpg",
        "thumbnailUrl": "https://example.com/thumbnails/apples1_thumb.jpg",
        "altText": "Fresh organic apples",
        "order": 1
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
  "error": "Bad Request",
  "details": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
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
  "message": "Forbidden - not your donation",
  "error": "Forbidden"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Donation not found",
  "error": "Not Found"
}
```

## Validation Rules

### Required Fields
- `title`: Donation title (max 100 characters)
- `category`: Food category (must be valid enum value)
- `quantity`: Quantity (must be positive number)
- `unit`: Unit of measurement
- `addressId`: Valid address ID
- `availableFrom`: Available from date/time
- `availableUntil`: Available until date/time

### Optional Fields
- `description`: Description (max 1000 characters)
- `subcategory`: Subcategory (max 50 characters)
- `estimatedServings`: Estimated servings (positive integer)
- `expiryDate`: Expiry date
- `bestBefore`: Best before date
- `freshness`: Freshness level (fresh, good, fair)
- `allergens`: Array of allergens
- `dietaryInfo`: Array of dietary information
- `ingredients`: Ingredients list
- `pickupInstructions`: Pickup instructions
- `urgency`: Urgency level (LOW, MEDIUM, HIGH, CRITICAL)
- `isPublic`: Public visibility (default: true)
- `requiresTransport`: Transport requirement (default: false)
- `requiresRefrigeration`: Refrigeration requirement (default: false)
- `specialRequirements`: Special requirements
- `isFree`: Free donation (default: true)
- `price`: Price (required if not free)
- `currency`: Currency (default: USD)
- `paymentMethod`: Payment method
- `negotiable`: Price negotiable (default: false)
- `targetRecipients`: Array of target recipients
- `priorityRecipients`: Array of priority recipients

## Testing Tips

1. **Authentication**: Ensure all authenticated endpoints include valid JWT token
2. **Validation**: Test with invalid data to verify validation rules
3. **File Uploads**: Test image uploads with different formats and sizes
4. **Filtering**: Test all filter parameters and combinations
5. **Pagination**: Test pagination with different page and limit values
6. **Location Search**: Test location-based search with coordinates
7. **Smart Matching**: Test smart matching with different user preferences
8. **Ownership**: Test that users can only update/delete their own donations
9. **Status Changes**: Test donation status changes and their effects
10. **Image Management**: Test image upload, update, and deletion
