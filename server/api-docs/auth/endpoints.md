# Authentication API Endpoints

## Base URL
```
http://localhost:5500/api/v1/auth
```

## Endpoints

### 1. Register User
**POST** `/register`

Register a new user in the system.

#### Request Body
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "DONOR",
  "userType": "INDIVIDUAL",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}
```

#### Response
```json
{
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "role": "DONOR",
      "userType": "INDIVIDUAL",
      "isActive": true,
      "isVerified": false,
      "verificationStatus": "PENDING"
    },
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

#### Validation Rules
- Email must be valid and unique
- Password must be at least 8 characters
- Role must be one of: DONOR, RECIPIENT, VOLUNTEER, ADMIN, BOTH
- UserType must be valid (see User Types in main README)
- First name and last name are required

### 2. Login
**POST** `/login`

Authenticate user with email and password.

#### Request Body
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "role": "DONOR",
      "userType": "INDIVIDUAL",
      "isActive": true,
      "isVerified": true
    },
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

### 3. Google OAuth Login
**POST** `/google`

Login using Google OAuth token.

#### Request Body
```json
{
  "googleToken": "google_oauth_token"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Google login successful",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@gmail.com",
      "role": "DONOR",
      "userType": "INDIVIDUAL",
      "oauthProvider": "google",
      "oauthProviderId": "google_user_id"
    },
    "access_token": "jwt_token",
    "refresh_token": "refresh_token"
  }
}
```

### 4. Link Google Account
**POST** `/google/link`

Link Google account to existing user account.

**Requires Authentication**

#### Request Body
```json
{
  "googleToken": "google_oauth_token"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Google account linked successfully",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "oauthProvider": "google",
      "oauthProviderId": "google_user_id"
    }
  }
}
```

### 5. Unlink Google Account
**POST** `/google/unlink`

Unlink Google account from user account.

**Requires Authentication**

#### Response
```json
{
  "statusCode": 200,
  "message": "Google account unlinked successfully"
}
```

### 6. Refresh Token
**POST** `/refresh`

Refresh access token using refresh token.

#### Request Body
```json
{
  "refreshToken": "refresh_token"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Token refreshed successfully",
  "data": {
    "access_token": "new_jwt_token",
    "refresh_token": "new_refresh_token"
  }
}
```

### 7. Fetch User Data
**POST** `/fetch-user`

Get user data using refresh token.

#### Request Body
```json
{
  "refreshToken": "refresh_token"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "User data fetched successfully",
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "role": "DONOR",
      "userType": "INDIVIDUAL",
      "profile": {
        "firstName": "John",
        "lastName": "Doe"
      }
    }
  }
}
```

### 8. Forgot Password
**POST** `/forgot-password`

Send password reset email to user.

#### Request Body
```json
{
  "email": "user@example.com"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Password reset email sent successfully"
}
```

### 9. Reset Password
**POST** `/reset-password`

Reset password using reset token.

#### Request Body
```json
{
  "token": "reset_token",
  "newPassword": "newpassword123"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Password reset successfully"
}
```

### 10. Verify OTP
**POST** `/verify-otp`

Verify OTP for email verification.

#### Request Body
```json
{
  "email": "user@example.com",
  "otp": "123456"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "OTP verified successfully",
  "data": {
    "user": {
      "id": "user_id",
      "isVerified": true,
      "verificationStatus": "VERIFIED"
    }
  }
}
```

### 11. Logout
**POST** `/logout`

Logout user and invalidate refresh token.

**Requires Authentication**

#### Request Body
```json
{
  "refreshToken": "refresh_token"
}
```

#### Response
```json
{
  "statusCode": 200,
  "message": "Logout successful"
}
```

### 12. Get Profile
**GET** `/profile`

Get current user profile.

**Requires Authentication**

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
    "profile": {
      "firstName": "John",
      "lastName": "Doe",
      "bio": "Food donor helping the community"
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
  "error": "Bad Request",
  "details": [
    {
      "field": "email",
      "message": "Email must be a valid email address"
    }
  ]
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid credentials",
  "error": "Unauthorized"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "User already exists",
  "error": "Conflict"
}
```

## Security Notes

1. **Password Requirements**: Minimum 8 characters
2. **Token Expiry**: Access tokens expire in 1 hour, refresh tokens in 7 days
3. **Rate Limiting**: Login attempts are rate-limited to prevent brute force attacks
4. **Email Verification**: Users must verify their email before full access
5. **Google OAuth**: Secure OAuth 2.0 flow with proper token validation

## Testing Tips

1. **Test Different Roles**: Use different user roles to test role-based access
2. **Token Management**: Test token refresh and expiration scenarios
3. **Validation**: Test with invalid data to verify validation rules
4. **Security**: Test with expired/invalid tokens
5. **OAuth Flow**: Test Google OAuth integration if available
