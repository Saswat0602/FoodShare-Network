import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from 'redux-logger';

// Import slices
import authSlice from './slices/authSlice';
import donationsSlice from './slices/donationsSlice';
import scheduleSlice from './slices/scheduleSlice';
import profileSlice from './slices/profileSlice';
import claimsSlice from './slices/claimsSlice';
import ratingsSlice from './slices/ratingsSlice';
import analyticsSlice from './slices/analyticsSlice';
import { api } from './services/api';
import socialSlice from './slices/socialSlice';
import notificationsSlice from './slices/notificationsSlice';
import uiSlice from './slices/uiSlice';

// Root reducer
const rootReducer = combineReducers({
  auth: authSlice,
  donations: donationsSlice,
  schedule: scheduleSlice,
  profile: profileSlice,
  claims: claimsSlice,
  ratings: ratingsSlice,
  analytics: analyticsSlice,
  social: socialSlice,
  notifications: notificationsSlice,
  ui: uiSlice,
  [api.reducerPath]: api.reducer,
});

// Persist configuration - don't persist auth state to ensure login screen shows initially
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['ui', 'profile'], // Only persist UI and profile state, not auth
  blacklist: ['auth', 'donations', 'schedule', 'claims', 'ratings', 'analytics', 'social', 'notifications'], // Don't persist these
};

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Global error handling middleware
const errorHandlingMiddleware = (store: any) => (next: any) => (action: any) => {
  // Handle network errors globally
  if (action.type && action.type.endsWith('/rejected')) {
    const error = action.payload || action.error?.message || 'An error occurred';
    
    // Log error for debugging
    if (__DEV__) {
      console.error('Redux Error:', {
        action: action.type,
        error: error,
        payload: action.payload,
      });
    }
    
    // You can add global error handling here, such as:
    // - Showing a global error toast
    // - Logging to analytics service
    // - Handling specific error types differently
  }
  
  return next(action);
};

// Store configuration
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(errorHandlingMiddleware, api.middleware), // Remove logger temporarily
  devTools: __DEV__,
});

// Persistor
export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 