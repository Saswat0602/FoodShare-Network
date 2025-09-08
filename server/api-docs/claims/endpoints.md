# Claims Module API Endpoints

## Overview
The Claims module handles donation claims, allowing recipients to claim donations and donors to manage those claims.

## Base URL
```
http://localhost:5500/api/v1/claims
```

## Authentication
All endpoints require JWT authentication via the `Authorization: Bearer <token>` header.

## Endpoints

### 1. Create Claim
**POST** `/claims`

Creates a new claim for a donation.

**Request Body:**
```json
{
  "donationId": "string",
  "message": "string",
  "estimatedPickupTime": "2024-01-15T10:00:00Z",
  "contactInfo": {
    "phone": "+1234567890",
    "email": "recipient@example.com"
  }
}
```

**Response:**
```json
{
  "id": "claim123",
  "donationId": "donation456",
  "claimantId": "user789",
  "message": "I would like to claim this donation",
  "status": "PENDING",
  "estimatedPickupTime": "2024-01-15T10:00:00Z",
  "createdAt": "2024-01-15T09:00:00Z"
}
```

### 2. Get User Claims
**GET** `/claims?role=claimant`

Retrieves claims for the authenticated user.

**Query Parameters:**
- `role`: "claimant" | "donor" (default: "claimant")

**Response:**
```json
{
  "claims": [
    {
      "id": "claim123",
      "donationId": "donation456",
      "status": "PENDING",
      "message": "I would like to claim this donation",
      "estimatedPickupTime": "2024-01-15T10:00:00Z",
      "createdAt": "2024-01-15T09:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
}
```

### 3. Get Claim by ID
**GET** `/claims/:id`

Retrieves a specific claim by its ID.

**Response:**
```json
{
  "id": "claim123",
  "donationId": "donation456",
  "claimantId": "user789",
  "donorId": "user101",
  "status": "PENDING",
  "message": "I would like to claim this donation",
  "estimatedPickupTime": "2024-01-15T10:00:00Z",
  "createdAt": "2024-01-15T09:00:00Z",
  "updatedAt": "2024-01-15T09:00:00Z"
}
```

### 4. Confirm Claim
**PUT** `/claims/:id/confirm`

Confirms a claim (donor action).

**Request Body:**
```json
{
  "message": "Confirmed, please pick up at the specified time"
}
```

**Response:**
```json
{
  "id": "claim123",
  "status": "CONFIRMED",
  "message": "Confirmed, please pick up at the specified time",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

### 5. Cancel Claim
**PUT** `/claims/:id/cancel`

Cancels a claim.

**Request Body:**
```json
{
  "reason": "No longer needed"
}
```

**Response:**
```json
{
  "id": "claim123",
  "status": "CANCELLED",
  "reason": "No longer needed",
  "updatedAt": "2024-01-15T10:00:00Z"
}
```

### 6. Complete Claim
**PUT** `/claims/:id/complete`

Marks a claim as completed.

**Response:**
```json
{
  "id": "claim123",
  "status": "COMPLETED",
  "completedAt": "2024-01-15T11:00:00Z",
  "updatedAt": "2024-01-15T11:00:00Z"
}
```

### 7. Get Claim Timeline
**GET** `/claims/:id/timeline`

Retrieves the timeline of events for a claim.

**Response:**
```json
{
  "claimId": "claim123",
  "timeline": [
    {
      "event": "CLAIM_CREATED",
      "timestamp": "2024-01-15T09:00:00Z",
      "description": "Claim was created",
      "userId": "user789"
    },
    {
      "event": "CLAIM_CONFIRMED",
      "timestamp": "2024-01-15T10:00:00Z",
      "description": "Claim was confirmed by donor",
      "userId": "user101"
    }
  ]
}
```

### 8. Get Claim Statistics
**GET** `/claims/stats`

Retrieves claim statistics for the authenticated user.

**Response:**
```json
{
  "totalClaims": 25,
  "pendingClaims": 5,
  "confirmedClaims": 15,
  "completedClaims": 10,
  "cancelledClaims": 3,
  "successRate": 0.8,
  "averageCompletionTime": "2.5 hours"
}
```

### 9. Search Claims
**GET** `/claims/search`

Searches claims with various filters.

**Query Parameters:**
- `status`: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED"
- `category`: Food category
- `location`: Location filter
- `dateFrom`: Start date
- `dateTo`: End date

**Response:**
```json
{
  "claims": [
    {
      "id": "claim123",
      "donationId": "donation456",
      "status": "PENDING",
      "message": "I would like to claim this donation",
      "estimatedPickupTime": "2024-01-15T10:00:00Z",
      "createdAt": "2024-01-15T09:00:00Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10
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
  "message": "Claim not found",
  "error": "Not Found"
}
```

## Test Data

### Valid Claim Creation
```json
{
  "donationId": "donation123",
  "message": "I would like to claim this donation for my family",
  "estimatedPickupTime": "2024-01-15T14:00:00Z",
  "contactInfo": {
    "phone": "+1234567890",
    "email": "recipient@foodshare.com"
  }
}
```

### Invalid Claim Creation
```json
{
  "donationId": "invalid_id",
  "message": "",
  "estimatedPickupTime": "invalid_date"
}
```

## Security Considerations

1. **Authentication Required**: All endpoints require valid JWT tokens
2. **Role-based Access**: Only donors can confirm claims, only claimants can complete claims
3. **Input Validation**: All input data is validated and sanitized
4. **Rate Limiting**: API calls are rate-limited to prevent abuse
5. **Audit Logging**: All claim actions are logged for security purposes

## Testing Scenarios

1. **Happy Path**: Create claim → Confirm → Complete
2. **Cancellation**: Create claim → Cancel
3. **Invalid Data**: Test with invalid donation IDs, empty messages, invalid dates
4. **Unauthorized Access**: Test without authentication tokens
5. **Role-based Access**: Test donor trying to complete claims, recipient trying to confirm
6. **Edge Cases**: Test with expired donations, already claimed donations
