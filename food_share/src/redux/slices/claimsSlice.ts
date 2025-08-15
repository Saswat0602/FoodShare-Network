import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Claim, ClaimFilters, ClaimStats } from '../../types';

// State interface
interface ClaimsState {
  claims: Claim[];
  filteredClaims: Claim[];
  selectedClaim: Claim | null;
  filters: ClaimFilters;
  stats: ClaimStats | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Initial state
const initialState: ClaimsState = {
  claims: [],
  filteredClaims: [],
  selectedClaim: null,
  filters: {},
  stats: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

// Removed async thunks – use RTK Query hooks from redux/services/api

// Claims slice
const claimsSlice = createSlice({
  name: 'claims',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action: PayloadAction<ClaimFilters>) => {
      state.filters = action.payload;
      state.filteredClaims = applyFilters(state.claims, action.payload);
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredClaims = state.claims;
    },
    setSelectedClaim: (state, action: PayloadAction<Claim | null>) => {
      state.selectedClaim = action.payload;
    },
    addClaim: (state, action: PayloadAction<Claim>) => {
      state.claims.unshift(action.payload);
      state.filteredClaims = applyFilters(state.claims, state.filters);
    },
    updateClaimInState: (state, action: PayloadAction<Partial<Claim> & { id: string }>) => {
      const index = state.claims.findIndex(c => c.id === action.payload.id);
      if (index !== -1) {
        state.claims[index] = { ...state.claims[index], ...action.payload };
        state.filteredClaims = applyFilters(state.claims, state.filters);
        
        if (state.selectedClaim?.id === action.payload.id) {
          state.selectedClaim = { ...state.selectedClaim, ...action.payload };
        }
      }
    },
    removeClaim: (state, action: PayloadAction<string>) => {
      state.claims = state.claims.filter(c => c.id !== action.payload);
      state.filteredClaims = applyFilters(state.claims, state.filters);
      
      if (state.selectedClaim?.id === action.payload) {
        state.selectedClaim = null;
      }
    },
  },
  extraReducers: () => {
    // RTK Query handles server state; keep this slice for UI/local state
  },
});

// Helper function to apply filters
const applyFilters = (claims: Claim[], filters: ClaimFilters): Claim[] => {
  let filtered = [...claims];
  
  // Status filter
  if (filters.status) {
    filtered = filtered.filter(claim => claim.status === filters.status);
  }
  
  // Sort by date (newest first)
  filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  
  return filtered;
};

// Export actions
export const {
  clearError,
  setFilters,
  clearFilters,
  setSelectedClaim,
  addClaim,
  updateClaimInState,
  removeClaim,
} = claimsSlice.actions;

// Export reducer
export default claimsSlice.reducer; 