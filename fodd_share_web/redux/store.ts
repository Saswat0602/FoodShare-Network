import { configureStore, combineReducers } from '@reduxjs/toolkit';
// import { createLogger } from 'redux-logger';

// Import slices
import authSlice from './slices/authSlice';
import donationsSlice from './slices/donationsSlice';
import scheduleSlice from './slices/scheduleSlice';
import profileSlice from './slices/profileSlice';
import uiSlice from './slices/uiSlice';
import analyticsSlice from './slices/analyticsSlice';
// import notificationsSlice from './slices/notificationsSlice';
import socialSlice from './slices/socialSlice';
import ratingsSlice from './slices/ratingsSlice';
import claimsSlice from './slices/claimsSlice';
import pickupsSlice from './slices/pickupsSlice';
import activitySlice from './slices/activitySlice';

// Root reducer
const rootReducer = combineReducers({
  auth: authSlice,
  donations: donationsSlice,
  schedule: scheduleSlice,
  profile: profileSlice,
  ui: uiSlice,
  analytics: analyticsSlice,
  // notifications: notificationsSlice,
  social: socialSlice,
  ratings: ratingsSlice,
  claims: claimsSlice,
  pickups: pickupsSlice,
  activity: activitySlice,
});

// Store configuration
export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }), // Temporarily removed logger
  devTools: process.env.NODE_ENV !== 'production',
});

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 