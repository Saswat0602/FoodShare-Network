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
import analyticsSlice from './slices/analyticsSlice';
import userAnalyticsSlice from './slices/userAnalyticsSlice';
import { api } from './services/api';
import notificationsSlice from './slices/notificationsSlice';
import uiSlice from './slices/uiSlice';

// Root reducer
const rootReducer = combineReducers({
  auth: authSlice,
  donations: donationsSlice,
  schedule: scheduleSlice,
  profile: profileSlice,
  claims: claimsSlice,
  analytics: analyticsSlice,
  notifications: notificationsSlice,
  ui: uiSlice,
  [api.reducerPath]: api.reducer,
});

// Persist configuration - don't persist auth state to ensure login screen shows initially
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['ui', 'profile'], // Only persist UI and profile state, not auth
  blacklist: ['auth', 'donations', 'schedule', 'claims', 'analytics', 'notifications'], // Don't persist these
};

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Global error handling middleware
const errorHandlingMiddleware = () => (next: any) => (action: any) => {
  // Handle network errors globally
  if (action.type && action.type.endsWith('/rejected')) {
    const error = action.payload || action.error?.message || 'An error occurred';
    
    // Only log non-authentication errors to prevent spam
    if (__DEV__ && !error.includes('401') && !error.includes('authentication')) {
      console.error('Redux Error:', {
        action: action.type,
        error: error,
        payload: action.payload,
      });
    }
    
    // Don't log authentication errors repeatedly
    if (error.includes('401') || error.includes('authentication')) {
      // Only log once per session
      if (!(global as any).authErrorLogged) {
        console.warn('Authentication error detected - some API calls may fail');
        (global as any).authErrorLogged = true;
      }
    }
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