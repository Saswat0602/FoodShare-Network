import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UIState } from '../../types';
import { ThemeMode } from '../../styles/theme';

// Initial state
const initialState: UIState = {
  theme: 'light',
  isLoading: false,
  error: null,
  language: 'en',
  notifications: {
    enabled: true,
    sound: true,
    vibration: true,
  },
  modals: {
    camera: false,
    map: false,
    chat: false,
    rating: false,
    filter: false,
    settings: false,
  },
  errors: {},
};

// UI slice
const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setTheme: (state, action: PayloadAction<ThemeMode>) => {
      state.theme = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    showModal: (state, action: PayloadAction<keyof UIState['modals']>) => {
      state.modals[action.payload] = true;
    },
    hideModal: (state, action: PayloadAction<keyof UIState['modals']>) => {
      state.modals[action.payload] = false;
    },
    hideAllModals: (state) => {
      Object.keys(state.modals).forEach(key => {
        state.modals[key as keyof UIState['modals']] = false;
      });
    },
    setError: (state, action: PayloadAction<{ key: string; message: string }>) => {
      const { key, message } = action.payload;
      state.errors[key] = message;
    },
    clearError: (state, action: PayloadAction<string>) => {
      delete state.errors[action.payload];
    },
    clearAllErrors: (state) => {
      state.errors = {};
    },
    toggleModal: (state, action: PayloadAction<keyof UIState['modals']>) => {
      const modalKey = action.payload;
      if (modalKey in state.modals) {
        state.modals[modalKey] = !state.modals[modalKey];
      }
    },
  },
});

// Export actions
export const {
  setTheme,
  setLoading,
  showModal,
  hideModal,
  hideAllModals,
  setError,
  clearError,
  clearAllErrors,
  toggleModal,
} = uiSlice.actions;

// Export reducer
export default uiSlice.reducer; 