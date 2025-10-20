# Backend Integration Analysis - React Native ↔ NestJS

## Overview

This document specifically analyzes the integration between the React Native mobile app (`food_share/`) and the NestJS backend (`server/`).

---

## 🔴 Critical Integration Issues

### 1. Type Mismatches Between Frontend and Backend

#### Issue: Enum Mismatches

**Backend (Prisma Schema):**
```prisma
enum DonationStatus {
  DRAFT
  ACTIVE
  CLAIMED
  PICKED_UP
  COMPLETED
  EXPIRED
  CANCELLED
}

enum FoodCategory {
  FRUITS_VEGETABLES
  BAKERY_ITEMS
  DAIRY_PRODUCTS
  MEAT_SEAFOOD
  PREPARED_MEALS
  PACKAGED_FOODS
  BEVERAGES
  FROZEN_FOODS
  GRAINS_CEREALS
  CONDIMENTS_SPICES
  OTHER
}
```

**Frontend (Types):**
```typescript
// food_share/src/types/donations.ts
export interface Donation {
  category: string;  // ❌ Should be FoodCategory enum
  status: string;    // ❌ Should be DonationStatus enum
}
```

**Impact:**
- Runtime errors when backend sends enum values
- Type safety lost
- Potential bugs in filtering and comparisons

**Solution:**
```typescript
// Option 1: Generate types from Prisma
// Add to server/package.json
"scripts": {
  "generate:client-types": "ts-node scripts/generate-client-types.ts"
}

// scripts/generate-client-types.ts
import { writeFileSync } from 'fs';
import { DonationStatus, FoodCategory } from '@prisma/client';

const types = `
export enum DonationStatus {
  ${Object.keys(DonationStatus).join(',\n  ')}
}

export enum FoodCategory {
  ${Object.keys(FoodCategory).join(',\n  ')}
}
`;

writeFileSync('../food_share/src/types/generated/enums.ts', types);

// Option 2: Use shared types package
// Create packages/shared-types/
// Export Prisma types
export type { DonationStatus, FoodCategory } from '@prisma/client';

// Option 3: Manual sync (not recommended)
// Keep types in sync manually - prone to errors
```

#### Issue: Pagination Response Mismatch

**Backend:**
```typescript
// server/src/modules/donations/donations.service.ts
// Returns both cursor and offset pagination
return {
  donations: donations,
  pagination: {
    // Cursor pagination
    cursor: lastDonation?.id,
    hasNextPage: donations.length === limit,
    limit: limit,
    
    // Offset pagination
    page: page,
    total: total,
    totalPages: Math.ceil(total / limit),
  },
};
```

**Frontend:**
```typescript
// food_share/src/services/donationsService.ts
// Different interfaces expect different formats
interface CursorPagination {
  cursor?: string;
  hasNextPage?: boolean;
  limit?: number;
}

interface OffsetPagination {
  page: number;
  total: number;
  totalPages: number;
}

// Some functions expect one, some expect the other
```

**Impact:**
- Confusing pagination logic
- Inconsistent user experience
- Bugs in load more functionality

**Solution:**
```typescript
// Standardize on one pagination method
// Recommended: Cursor-based for mobile

// Backend: donations.service.ts
return {
  data: donations,
  pageInfo: {
    hasNextPage: boolean,
    hasPreviousPage: boolean,
    startCursor: string | null,
    endCursor: string | null,
  },
  totalCount: number,
};

// Frontend: Match exactly
interface PaginatedResponse<T> {
  data: T[];
  pageInfo: {
    hasNextPage: boolean;
    hasPreviousPage: boolean;
    startCursor: string | null;
    endCursor: string | null;
  };
  totalCount: number;
}
```

---

### 2. API Endpoint Inconsistencies

#### Issue: Different URL Patterns

**Backend Routes:**
```typescript
// server/src/modules/donations/donations.controller.ts
@Get()                              // GET /api/v1/donations
@Get(':id')                        // GET /api/v1/donations/:id
@Get('nearby')                     // GET /api/v1/donations/nearby
@Get('my-donations')               // GET /api/v1/donations/my-donations
@Get('smart-matches')              // GET /api/v1/donations/smart-matches
```

**Frontend Endpoints:**
```typescript
// food_share/src/config/endpoints.ts
DONATIONS: {
  LIST: '/donations',
  MY_DONATIONS: '/donations/my-donations',
  NEARBY: '/donations/nearby',
  SMART_MATCHES: '/donations/smart-matches',  // ❌ But calls matching service
}

// But also:
MATCHING: {
  SMART_MATCHES: '/matching/smart-matches',   // ❌ Duplicate?
  SUGGESTIONS: '/matching/suggestions',
}
```

**Problem:**
- Smart matches endpoint called from two places
- Confusion about which endpoint to use
- Potential for inconsistent data

**Solution:**
```typescript
// Clarify endpoint responsibilities
DONATIONS: {
  LIST: '/donations',
  CREATE: '/donations',
  GET_BY_ID: (id: string) => `/donations/${id}`,
  MY_DONATIONS: '/donations/my-donations',
  NEARBY: '/donations/nearby',
  // Remove smart-matches - belongs to matching
}

MATCHING: {
  SMART_MATCHES: '/matching/smart-matches',      // For personalized matches
  SUGGESTIONS: '/matching/suggestions',           // For suggestions
  DONATION_MATCHES: '/matching/donation-matches', // For specific donation
}
```

#### Issue: Inconsistent Parameter Naming

**Backend:**
```typescript
// server/src/modules/donations/donations.controller.ts
@Get()
async findAll(@Query() filters: DonationFiltersDto) {
  // Uses: sortBy, sortOrder, category, urgency
}
```

**Frontend:**
```typescript
// food_share/src/services/donationsService.ts
// Sometimes uses sortBy
if (filters.sortBy) params.append('sortBy', filters.sortBy);

// Other times uses orderBy
if (filters.orderBy) params.append('orderBy', filters.orderBy); // ❌ Backend doesn't support this
```

**Solution:**
- Document all API parameters
- Use TypeScript types from backend DTOs
- Validate parameters before sending

---

### 3. Authentication Flow Issues

#### Issue: Token Refresh Race Condition

**Problem:**
When multiple requests fail with 401 simultaneously, multiple refresh requests are sent:

```typescript
// Current implementation in axiosInstance.ts
if (error.response?.status === 401 && !originalRequest._retry) {
  originalRequest._retry = true;
  
  // ❌ If 5 requests fail at once, 5 refresh requests are sent
  const response = await axios.post('/auth/refresh', { refreshToken });
}
```

**Impact:**
- Multiple refresh token requests
- Can invalidate tokens
- User logged out unnecessarily

**Solution:**
```typescript
// Implement token refresh queue
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onTokenRefreshed = (token: string) => {
  refreshSubscribers.forEach(cb => cb(token));
  refreshSubscribers = [];
};

// In interceptor
if (error.response?.status === 401) {
  if (!isRefreshing) {
    isRefreshing = true;
    
    try {
      const response = await refreshTokenRequest();
      const { accessToken } = response.data;
      onTokenRefreshed(accessToken);
      isRefreshing = false;
      return axiosInstance(originalRequest);
    } catch (err) {
      isRefreshing = false;
      return Promise.reject(err);
    }
  }
  
  // Queue the request
  return new Promise((resolve) => {
    subscribeTokenRefresh((token: string) => {
      originalRequest.headers.Authorization = `Bearer ${token}`;
      resolve(axiosInstance(originalRequest));
    });
  });
}
```

#### Issue: OAuth Token Storage Mismatch

**Backend:**
```typescript
// server/src/modules/auth/auth.service.ts
async googleLogin(googleLoginDto: GoogleLoginDto) {
  // Returns:
  return {
    user: user,
    accessToken: accessToken,
    refreshToken: refreshToken,
    // Also stores in database:
    oauthAccessToken: googleAccessToken,
    oauthRefreshToken: googleRefreshToken,
  };
}
```

**Frontend:**
```typescript
// food_share/src/services/authService.ts
async googleLogin(data: GoogleLoginData): Promise<AuthResponse> {
  const response = await axiosInstance.post('/auth/google', data);
  // ❌ Only stores accessToken and refreshToken
  // Doesn't handle oauthAccessToken, oauthRefreshToken
  return response.data;
}
```

**Problem:**
- OAuth tokens not stored on client
- Can't refresh Google tokens
- May need re-authentication

**Solution:**
```typescript
// Store all tokens appropriately
interface AuthResponse {
  user: User;
  accessToken: string;          // Our JWT
  refreshToken: string;          // Our refresh token
  oauthAccessToken?: string;     // Google's access token
  oauthRefreshToken?: string;    // Google's refresh token
  oauthExpiresAt?: string;       // When Google token expires
}

// Store in secure storage
await SecureStore.setItemAsync('accessToken', response.accessToken);
await SecureStore.setItemAsync('refreshToken', response.refreshToken);
if (response.oauthAccessToken) {
  await SecureStore.setItemAsync('oauthAccessToken', response.oauthAccessToken);
}
```

---

### 4. Data Synchronization Issues

#### Issue: Optimistic Updates Not Reverting

**Frontend:**
```typescript
// food_share/src/hooks/useDonations.ts
const createDonation = useCallback(async (data) => {
  // ❌ No optimistic update
  // ❌ No revert on failure
  const donation = await donationsService.createDonation(data);
  return donation;
}, []);
```

**Better Approach:**
```typescript
const createDonation = useCallback(async (data) => {
  // Generate temporary ID
  const tempId = `temp-${Date.now()}`;
  const optimisticDonation = {
    ...data,
    id: tempId,
    status: 'CREATING',
  };
  
  // Add to state immediately
  setDonations(prev => [optimisticDonation, ...prev]);
  
  try {
    const donation = await donationsService.createDonation(data);
    
    // Replace optimistic with real data
    setDonations(prev => 
      prev.map(d => d.id === tempId ? donation : d)
    );
    
    return donation;
  } catch (error) {
    // Revert optimistic update
    setDonations(prev => 
      prev.filter(d => d.id !== tempId)
    );
    
    throw error;
  }
}, []);
```

#### Issue: Stale Data After Mutations

**Problem:**
```typescript
// User creates a donation
await createDonation(data);

// List screen still shows old data
// Need manual refresh
```

**Solution:**
```typescript
// Use React Query / TanStack Query for automatic refetching
import { useMutation, useQueryClient } from '@tanstack/react-query';

const queryClient = useQueryClient();

const createDonationMutation = useMutation({
  mutationFn: (data: CreateDonationData) => 
    donationsService.createDonation(data),
  onSuccess: () => {
    // Invalidate and refetch donations
    queryClient.invalidateQueries(['donations']);
    queryClient.invalidateQueries(['myDonations']);
  },
});

// Or use Redux RTK Query (already partially set up)
// server/src/redux/services/api.ts
export const donationsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getDonations: builder.query({
      query: (filters) => ({ url: '/donations', params: filters }),
      providesTags: ['Donations'],
    }),
    createDonation: builder.mutation({
      query: (data) => ({
        url: '/donations',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Donations'], // Auto refetch
    }),
  }),
});
```

---

### 5. Real-Time Data Issues

#### Issue: WebSocket Not Implemented on Frontend

**Backend:**
```typescript
// server/src/modules/websocket/websocket.gateway.ts
@WebSocketGateway()
export class WebsocketGateway {
  @SubscribeMessage('donation:created')
  handleDonationCreated(client: Socket, payload: any) {
    // Broadcasts new donations
    this.server.emit('donation:new', payload);
  }
}
```

**Frontend:**
```typescript
// ❌ No WebSocket client
// ❌ No real-time updates
// Users need to manually refresh
```

**Impact:**
- Users don't see new donations immediately
- Claims might be made on already-claimed items
- Poor real-time experience

**Solution:**
```typescript
// Install socket.io-client
npm install socket.io-client

// services/websocketService.ts
import io from 'socket.io-client';

class WebSocketService {
  private socket: Socket | null = null;

  connect(token: string) {
    this.socket = io(API_BASE_URL, {
      auth: { token },
      transports: ['websocket'],
    });

    this.socket.on('connect', () => {
      console.log('WebSocket connected');
    });

    this.socket.on('donation:new', (donation) => {
      // Update Redux store or trigger refetch
      store.dispatch(addDonation(donation));
    });

    this.socket.on('donation:claimed', (data) => {
      store.dispatch(updateDonation(data));
    });
  }

  disconnect() {
    this.socket?.disconnect();
  }
}

export const websocketService = new WebSocketService();

// In App.tsx or auth flow
useEffect(() => {
  if (isAuthenticated && token) {
    websocketService.connect(token);
    
    return () => {
      websocketService.disconnect();
    };
  }
}, [isAuthenticated, token]);
```

---

### 6. Image Upload Issues

#### Issue: Large Image Upload Without Compression

**Frontend:**
```typescript
// food_share/src/services/donationsService.ts
async uploadDonationImages(donationId: string, images: string[]) {
  // ❌ Sends base64 images directly
  // ❌ No compression
  // ❌ Can exceed request size limits
  const response = await axiosInstance.post('/donations/upload-images', {
    images,
  });
  return response.data;
}
```

**Backend:**
```typescript
// server/src/modules/uploads/uploads.service.ts
// Expects multipart/form-data, not base64
async uploadFile(file: Express.Multer.File) {
  // Uses multer for file uploads
}
```

**Mismatch:**
- Frontend sends base64
- Backend expects multipart
- Won't work!

**Solution:**
```typescript
// Frontend: Use multipart form data
import { launchImageLibrary } from 'react-native-image-picker';
import ImageResizer from 'react-native-image-resizer';

async uploadDonationImages(donationId: string, imageUris: string[]) {
  const formData = new FormData();
  
  for (const uri of imageUris) {
    // Compress image
    const resizedImage = await ImageResizer.createResizedImage(
      uri,
      1200,  // max width
      1200,  // max height
      'JPEG',
      80,    // quality
    );
    
    formData.append('images', {
      uri: resizedImage.uri,
      type: 'image/jpeg',
      name: `donation-${Date.now()}.jpg`,
    } as any);
  }
  
  const response = await axiosInstance.post(
    '/uploads/images',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      // Show upload progress
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        console.log(`Upload progress: ${percentCompleted}%`);
      },
    }
  );
  
  return response.data;
}
```

---

### 7. Error Response Handling

#### Issue: Backend Error Format Not Consistent

**Backend:**
```typescript
// server/src/shared/filters/global-exception.filter.ts
// Different error formats depending on exception type

// Validation Error:
{
  statusCode: 400,
  message: ['field1 is required', 'field2 is invalid'],
  error: 'Bad Request'
}

// Custom Error:
{
  statusCode: 404,
  message: 'Donation not found',
  error: 'Not Found'
}

// Internal Error:
{
  statusCode: 500,
  message: 'Internal server error'
}
```

**Frontend:**
```typescript
// food_share/src/utils/errorHandler.ts
// Expects consistent format
export const parseApiError = (error: any): ApiError => {
  // ❌ message might be string or array
  const { message, code, details } = error.response.data;
  return createApiError(message, code, details);
};
```

**Solution:**
```typescript
// Standardize backend error format
// server/src/shared/filters/global-exception.filter.ts
catch(exception: unknown, host: ArgumentsHost) {
  const ctx = host.switchToHttp();
  const response = ctx.getResponse();
  
  // Always return same format
  const errorResponse = {
    success: false,
    error: {
      code: this.getErrorCode(exception),
      message: this.getErrorMessage(exception),
      details: this.getErrorDetails(exception),
      timestamp: new Date().toISOString(),
      path: request.url,
    },
  };
  
  response.status(status).json(errorResponse);
}

// Frontend: Parse consistent format
export const parseApiError = (error: any): AppError => {
  const { error: apiError } = error.response.data;
  return {
    code: apiError.code,
    message: Array.isArray(apiError.message) 
      ? apiError.message.join(', ') 
      : apiError.message,
    details: apiError.details,
    timestamp: apiError.timestamp,
  };
};
```

---

## ⚡ Integration Best Practices

### 1. Type Generation Strategy

**Recommended Approach: OpenAPI/Swagger**

```bash
# Backend: Generate OpenAPI spec
npm install @nestjs/swagger

# server/src/main.ts
const config = new DocumentBuilder()
  .setTitle('FoodShare API')
  .setVersion('1.0')
  .build();
const document = SwaggerModule.createDocument(app, config);

// Save to file
writeFileSync('./api-spec.json', JSON.stringify(document));

# Frontend: Generate TypeScript client
npm install @openapitools/openapi-generator-cli

# Generate types and API client
openapi-generator-cli generate \
  -i ../server/api-spec.json \
  -g typescript-axios \
  -o src/api/generated
```

### 2. API Versioning

```typescript
// Backend: Version your API properly
// server/src/main.ts
app.setGlobalPrefix('api/v1');

// When you need breaking changes
app.setGlobalPrefix('api/v2');

// Frontend: Support multiple versions
const API_VERSION = Config.API_VERSION || 'v1';

export const API_ENDPOINTS = {
  DONATIONS: {
    LIST: `/api/${API_VERSION}/donations`,
  },
};
```

### 3. Request/Response Logging

```typescript
// Backend: Log all requests in development
// server/src/main.ts
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`, req.body);
    next();
  });
}

// Frontend: Log all API calls in development
// services/axiosInstance.ts
if (__DEV__) {
  axiosInstance.interceptors.request.use(config => {
    logger.debug('API Request', {
      method: config.method,
      url: config.url,
      params: config.params,
      data: config.data,
    });
    return config;
  });
}
```

### 4. Contract Testing

```typescript
// Test that frontend expectations match backend responses
// __tests__/api-contracts.test.ts
describe('API Contracts', () => {
  it('donations list response matches expected format', async () => {
    const response = await api.getDonations();
    
    expect(response).toMatchObject({
      donations: expect.arrayContaining([
        expect.objectContaining({
          id: expect.any(String),
          title: expect.any(String),
          category: expect.stringMatching(/^(FRUITS_VEGETABLES|BAKERY_ITEMS|...)$/),
          status: expect.stringMatching(/^(DRAFT|ACTIVE|...)$/),
        }),
      ]),
      pagination: expect.objectContaining({
        hasNextPage: expect.any(Boolean),
        cursor: expect.any(String),
      }),
    });
  });
});
```

---

## 📋 Integration Checklist

### Immediate Actions
- [ ] Sync TypeScript types between frontend and backend
- [ ] Fix pagination response format mismatch
- [ ] Standardize error response format
- [ ] Implement proper token refresh queue
- [ ] Fix image upload to use multipart/form-data
- [ ] Add WebSocket support for real-time updates

### Short Term
- [ ] Set up OpenAPI/Swagger documentation
- [ ] Generate TypeScript client from OpenAPI spec
- [ ] Implement contract testing
- [ ] Add request/response logging
- [ ] Document all API endpoints
- [ ] Add API versioning strategy

### Long Term
- [ ] Implement offline support with sync
- [ ] Add request caching layer
- [ ] Implement optimistic updates properly
- [ ] Add comprehensive integration tests
- [ ] Set up API monitoring and alerting
- [ ] Create API changelog

---

## 🔍 Testing Integration

### Integration Test Example

```typescript
// __tests__/integration/donations.test.ts
describe('Donations Integration', () => {
  it('should create donation and appear in list', async () => {
    // Create donation via API
    const donation = await donationsService.createDonation({
      title: 'Test Donation',
      category: 'FRUITS_VEGETABLES',
      quantity: 10,
      unit: 'kg',
    });
    
    expect(donation.id).toBeDefined();
    expect(donation.status).toBe('ACTIVE');
    
    // Verify it appears in list
    const list = await donationsService.getDonations();
    expect(list.donations).toContainEqual(
      expect.objectContaining({ id: donation.id })
    );
    
    // Verify can retrieve by ID
    const retrieved = await donationsService.getDonationById(donation.id);
    expect(retrieved).toMatchObject(donation);
  });
  
  it('should handle concurrent token refresh', async () => {
    // Simulate expired token
    await setExpiredToken();
    
    // Make multiple simultaneous requests
    const requests = [
      donationsService.getDonations(),
      claimsService.getClaims(),
      userService.getProfile(),
    ];
    
    // All should succeed with only one refresh call
    const results = await Promise.all(requests);
    
    expect(results).toHaveLength(3);
    expect(getRefreshCallCount()).toBe(1); // Only one refresh
  });
});
```

---

## 📊 Monitoring Integration Health

### Add Health Checks

```typescript
// Backend: server/src/health.controller.ts
@Get('health')
getHealth() {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: await this.checkDatabase(),
    redis: await this.checkRedis(),
  };
}

// Frontend: Periodic health check
useEffect(() => {
  const checkHealth = async () => {
    try {
      const health = await api.getHealth();
      setServerStatus('healthy');
    } catch (error) {
      setServerStatus('unhealthy');
      // Show offline banner
    }
  };
  
  const interval = setInterval(checkHealth, 60000); // Every minute
  return () => clearInterval(interval);
}, []);
```

---

## 🎯 Priority Fixes

1. **Week 1: Critical Type Safety**
   - Sync enums and types
   - Fix pagination formats
   - Standardize error responses

2. **Week 2: Authentication & Security**
   - Fix token refresh race condition
   - Implement proper OAuth token handling
   - Add request/response validation

3. **Week 3: Real-Time & Performance**
   - Implement WebSocket
   - Add request caching
   - Optimize image uploads

4. **Week 4: Testing & Documentation**
   - Contract testing
   - Integration tests
   - API documentation

---

**End of Backend Integration Analysis**

