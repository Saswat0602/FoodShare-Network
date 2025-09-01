# FoodShare Web Architecture

This document outlines the reorganized architecture for the FoodShare web application, following the same patterns as the React Native version.

## Architecture Overview

The web version follows a modular, clean architecture with proper separation of concerns:

```
fodd_share_web/
├── types/           # All TypeScript interfaces and types
├── services/        # API service classes
├── hooks/           # Custom React hooks for data management
├── redux/           # Redux store and slices
├── config/          # Configuration files
└── examples/        # Usage examples
```

## Key Principles

1. **No Infinite Calls**: All hooks use `useCallback` for proper memoization
2. **DRY Principle**: No code duplication across the application
3. **Type Safety**: All interfaces are properly typed and separated
4. **Redux Integration**: Proper state management with RTK
5. **Future RTK Query Ready**: Architecture designed for easy migration to RTK Query

## Type Organization

### `/types/auth.ts`
Authentication-related types:
- `LoginCredentials`
- `RegisterData`
- `AuthResponse`
- `UserRole` and `FrontendRole`
- Role mapping functions

### `/types/user.ts`
User-related types:
- `User`
- `UserProfile`
- `Address`
- `UserPreferences`
- `AvailabilitySchedule`
- `SocialLinks`

### `/types/index.ts`
Central export file for all types.

## Service Layer

### `/services/authService.ts`
Clean service class with proper error handling:
- All methods wrapped in try-catch blocks
- Consistent error logging
- No duplicate type definitions
- Proper imports from types folder

### `/services/userService.ts`
User management service with all required methods:
- `getCurrentUser()`
- `updateUserProfile()`
- `getUserAddresses()`
- `addAddress()`
- `updateAddress()`
- `deleteAddress()`
- `getAvailableRoles()`
- `changeRole()`

## Hook Layer

### `/hooks/useAuthWeb.ts`
Follows React Native pattern:
- Uses Redux `useSelector` and `useDispatch`
- All functions wrapped in `useCallback`
- Proper dependency management
- No infinite re-renders
- Returns comprehensive state and actions

## Redux Integration

### `/redux/slices/authSlice.ts`
Complete auth slice with:
- All async thunks (`loginUser`, `registerUser`, `logoutUser`, etc.)
- Proper loading states
- Error handling
- `restoreAuthState` for persistence

### `/redux/store.ts`
Clean store configuration with:
- All slices combined
- Proper middleware setup
- TypeScript types exported

## Usage Example

```tsx
import { useAuthWeb } from '../hooks/useAuthWeb';

const MyComponent = () => {
  const {
    // State
    user,
    isAuthenticated,
    isLoading,
    error,
    
    // Actions
    login,
    register,
    logout,
    updateProfile,
    clearError,
  } = useAuthWeb();

  const handleLogin = async (credentials) => {
    try {
      const result = await login(credentials);
      if (login.fulfilled.match(result)) {
        console.log('Login successful');
      }
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  // Component logic...
};
```

## Key Benefits

1. **No Infinite Calls**: Proper `useCallback` usage prevents unnecessary re-renders
2. **Type Safety**: All operations are properly typed
3. **Consistent Error Handling**: Standardized error handling across all services
4. **Easy Testing**: Modular architecture makes testing straightforward
5. **Future-Proof**: Ready for RTK Query migration
6. **DRY Compliance**: No code duplication
7. **Clean Separation**: Types, services, and hooks are properly separated

## Migration to RTK Query

When ready to migrate to RTK Query:

1. **Types**: Already properly organized, no changes needed
2. **Services**: Can be converted to RTK Query endpoints
3. **Hooks**: Can be replaced with RTK Query hooks
4. **Redux**: Can be simplified to only manage UI state

## Best Practices

1. **Always use `useCallback`** for functions returned from hooks
2. **Import types from `/types`** folder, not from services
3. **Handle errors properly** in try-catch blocks
4. **Use Redux for state management** instead of local state
5. **Follow the established patterns** for consistency

## File Structure

```
types/
├── auth.ts          # Authentication types
├── user.ts          # User-related types
├── donations.ts     # Donation types
├── claims.ts        # Claim types
├── notifications.ts # Notification types
└── index.ts         # Central export

services/
├── authService.ts   # Authentication service
├── userService.ts   # User management service
├── donationsService.ts
├── claimsService.ts
└── axiosInstance.ts # HTTP client configuration

hooks/
├── useAuthWeb.ts    # Authentication hook
├── useDonationsWeb.ts
├── useClaimsWeb.ts
└── useNotificationsWeb.ts

redux/
├── store.ts         # Redux store
└── slices/
    ├── authSlice.ts
    ├── donationsSlice.ts
    └── claimsSlice.ts
```

This architecture ensures a clean, maintainable, and scalable codebase that follows React and Redux best practices.
