# ParamBuilder Utility - Best Practices Guide

## Problem
Your codebase has many repetitive `if` statements for building URL parameters:

```typescript
// ❌ BAD: Repetitive if statements
const params = new URLSearchParams();
if (filters.category) params.append('category', filters.category);
if (filters.status) params.append('status', filters.status);
if (filters.page) params.append('page', filters.page.toString());
if (filters.limit) params.append('limit', filters.limit.toString());
if (filters.requiresRefrigeration !== undefined) params.append('requiresRefrigeration', filters.requiresRefrigeration.toString());
// ... 20+ more if statements
```

## Solution
Use the `ParamBuilder` utility to eliminate repetitive code:

```typescript
// ✅ GOOD: Clean, maintainable code
import { ParamBuilder } from '../utils/paramBuilder';

// Method 1: Simple parameters
const params = ParamBuilder.buildSimpleParams(filters);

// Method 2: With exclusions
const params = ParamBuilder.buildSimpleParams(filters, ['internalField']);

// Method 3: Advanced with mappings
const arrayFields = ['category', 'status'];
const booleanFields = ['requiresRefrigeration', 'verifiedDonorsOnly'];
const mappings = ParamBuilder.createMappings(filters, arrayFields, booleanFields);
const params = ParamBuilder.buildParams(filters, mappings);
```

## Real Examples from Your Codebase

### 1. Matching Service (Before vs After)

**Before:**
```typescript
async searchMatches(filters: MatchingFilters): Promise<MatchingResult> {
  const params = new URLSearchParams();
  
  if (filters.category) filters.category.forEach(cat => params.append('category', cat));
  if (filters.urgency) filters.urgency.forEach(urg => params.append('urgency', urg));
  if (filters.status) filters.status.forEach(status => params.append('status', status));
  if (filters.latitude) params.append('latitude', filters.latitude.toString());
  if (filters.longitude) params.append('longitude', filters.longitude.toString());
  if (filters.radius) params.append('radius', filters.radius.toString());
  if (filters.availableFrom) params.append('availableFrom', filters.availableFrom);
  if (filters.availableUntil) params.append('availableUntil', filters.availableUntil);
  if (filters.minQuantity) params.append('minQuantity', filters.minQuantity.toString());
  if (filters.maxQuantity) params.append('maxQuantity', filters.maxQuantity.toString());
  if (filters.requiresRefrigeration !== undefined) params.append('requiresRefrigeration', filters.requiresRefrigeration.toString());
  if (filters.requiresTransport !== undefined) params.append('requiresTransport', filters.requiresTransport.toString());
  if (filters.minExpirationHours) params.append('minExpirationHours', filters.minExpirationHours.toString());
  if (filters.minDonorRating) params.append('minDonorRating', filters.minDonorRating.toString());
  if (filters.verifiedDonorsOnly !== undefined) params.append('verifiedDonorsOnly', filters.verifiedDonorsOnly.toString());
  if (filters.sortBy) params.append('sortBy', filters.sortBy);
  if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
  if (filters.page) params.append('page', filters.page.toString());
  if (filters.limit) params.append('limit', filters.limit.toString());
  
  // ... rest of the method
}
```

**After:**
```typescript
async searchMatches(filters: MatchingFilters): Promise<MatchingResult> {
  const arrayFields = ['category', 'urgency', 'status'];
  const booleanFields = ['requiresRefrigeration', 'requiresTransport', 'verifiedDonorsOnly'];
  
  const mappings = ParamBuilder.createMappings(filters, arrayFields, booleanFields);
  const params = ParamBuilder.buildParams(filters, mappings);
  
  // ... rest of the method
}
```

### 2. Search Service (Before vs After)

**Before:**
```typescript
async searchDonations(query: SearchQuery): Promise<SearchResponse> {
  const params = new URLSearchParams();
  params.append('q', query.q);
  
  if (query.category) params.append('category', query.category);
  if (query.subcategory) params.append('subcategory', query.subcategory);
  if (query.status) params.append('status', query.status);
  if (query.page) params.append('page', query.page.toString());
  if (query.limit) params.append('limit', query.limit.toString());
  if (query.sortBy) params.append('sortBy', query.sortBy);
  if (query.sortOrder) params.append('sortOrder', query.sortOrder);
  // ... more if statements
}
```

**After:**
```typescript
async searchDonations(query: SearchQuery): Promise<SearchResponse> {
  const params = new URLSearchParams();
  params.append('q', query.q);
  
  const searchParams = ParamBuilder.buildSimpleParams(query, ['q']);
  
  // Handle nested objects
  if (query.location) {
    searchParams.append('latitude', query.location.latitude.toString());
    searchParams.append('longitude', query.location.longitude.toString());
    searchParams.append('radius', query.location.radius.toString());
  }
  
  // ... rest of the method
}
```

## Usage Patterns

### Pattern 1: Simple Parameters
Use when you have basic key-value pairs:

```typescript
const params = ParamBuilder.buildSimpleParams(filters);
```

### Pattern 2: Exclude Internal Fields
Use when you want to exclude certain fields:

```typescript
const params = ParamBuilder.buildSimpleParams(filters, ['internalId', 'secretField']);
```

### Pattern 3: Handle Arrays and Booleans
Use when you have array fields or boolean fields that need special handling:

```typescript
const arrayFields = ['categories', 'tags', 'statuses'];
const booleanFields = ['isActive', 'isVerified', 'requiresTransport'];

const mappings = ParamBuilder.createMappings(filters, arrayFields, booleanFields);
const params = ParamBuilder.buildParams(filters, mappings);
```

### Pattern 4: Custom Transformations
Use when you need custom value transformations:

```typescript
const mappings = [
  { key: 'date', value: filters.date, transform: (date) => date.toISOString() },
  { key: 'amount', value: filters.amount, transform: (amount) => amount.toFixed(2) }
];

const params = ParamBuilder.buildParams(filters, mappings);
```

## Benefits

1. **Reduced Code Duplication**: Eliminates repetitive if statements
2. **Better Maintainability**: Changes to parameter logic in one place
3. **Type Safety**: Better TypeScript support with proper interfaces
4. **Consistency**: Same pattern across all services
5. **Readability**: Code is more self-documenting
6. **Testing**: Easier to test parameter building logic

## Migration Guide

1. **Identify repetitive patterns** in your services
2. **Import ParamBuilder** utility
3. **Replace if statements** with ParamBuilder methods
4. **Test thoroughly** to ensure parameters are built correctly
5. **Update documentation** for your team

## Files to Update

Based on the grep search, these files need refactoring:

- `food_share/src/services/ratingsService.ts`
- `food_share/src/services/notificationsService.ts`
- `food_share/src/services/userService.ts`
- `fodd_share_web/services/ratingsService.ts`
- `fodd_share_web/services/matchingService.ts`
- `fodd_share_web/services/searchService.ts`
- `fodd_share_web/services/claimsService.ts`
- `fodd_share_web/services/socialService.ts`
- `fodd_share_web/services/pickupService.ts`
- `fodd_share_web/services/userService.ts`
- And many more...

## Best Practices

1. **Use simple params** for basic key-value objects
2. **Use mappings** for complex objects with arrays/booleans
3. **Handle nested objects** manually when needed
4. **Exclude internal fields** that shouldn't be sent to API
5. **Test parameter building** with various filter combinations
6. **Document field types** in your interfaces
