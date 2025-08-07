import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from 'redux-logger';

// Import slices
import authSlice from './slices/authSlice';
import donationsSlice from './slices/donationsSlice';
import scheduleSlice from './slices/scheduleSlice';
import profileSlice from './slices/profileSlice';
import uiSlice from './slices/uiSlice';

// Root reducer
const rootReducer = combineReducers({
  auth: authSlice,
  donations: donationsSlice,
  schedule: scheduleSlice,
  profile: profileSlice,
  ui: uiSlice,
});

// Persist configuration - don't persist auth state to ensure login screen shows initially
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: ['ui'], // Only persist UI state, not auth
  blacklist: ['auth', 'donations', 'schedule', 'profile'], // Don't persist these
};

// Persisted reducer
const persistedReducer = persistReducer(persistConfig, rootReducer);

// Store configuration
export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(logger),
  devTools: __DEV__,
});

// Persistor
export const persistor = persistStore(store);

// Export types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch; 