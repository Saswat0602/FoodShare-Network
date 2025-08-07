import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Claim, CreateClaimDto, UpdateClaimDto, ClaimFilters, ClaimStats } from '../../types';
import claimsService from '../../services/claimsService';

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

// Async thunks
export const fetchClaims = createAsyncThunk(
  'claims/fetchClaims',
  async (filters: ClaimFilters = {}, { rejectWithValue }) => {
    try {
      const claims = await claimsService.getUserClaims(filters);
      return claims;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch claims');
    }
  }
);

export const fetchClaimById = createAsyncThunk(
  'claims/fetchClaimById',
  async (id: string, { rejectWithValue }) => {
    try {
      const claim = await claimsService.getClaimById(id);
      return claim;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch claim');
    }
  }
);

export const createClaim = createAsyncThunk(
  'claims/createClaim',
  async (claimData: CreateClaimDto, { rejectWithValue }) => {
    try {
      const claim = await claimsService.createClaim(claimData);
      return claim;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create claim');
    }
  }
);

export const updateClaim = createAsyncThunk(
  'claims/updateClaim',
  async ({ id, updateData }: { id: string; updateData: UpdateClaimDto }, { rejectWithValue }) => {
    try {
      const claim = await claimsService.updateClaim(id, updateData);
      return claim;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update claim');
    }
  }
);

export const confirmClaim = createAsyncThunk(
  'claims/confirmClaim',
  async ({ id, updateData }: { id: string; updateData: UpdateClaimDto }, { rejectWithValue }) => {
    try {
      const claim = await claimsService.confirmClaim(id, updateData);
      return claim;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to confirm claim');
    }
  }
);

export const cancelClaim = createAsyncThunk(
  'claims/cancelClaim',
  async ({ id, reason }: { id: string; reason: string }, { rejectWithValue }) => {
    try {
      const claim = await claimsService.cancelClaim(id, reason);
      return claim;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel claim');
    }
  }
);

export const completeClaim = createAsyncThunk(
  'claims/completeClaim',
  async (id: string, { rejectWithValue }) => {
    try {
      const claim = await claimsService.completeClaim(id);
      return claim;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to complete claim');
    }
  }
);

export const fetchClaimStats = createAsyncThunk(
  'claims/fetchClaimStats',
  async (_, { rejectWithValue }) => {
    try {
      const stats = await claimsService.getClaimStats();
      return stats;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch claim stats');
    }
  }
);

export const searchClaims = createAsyncThunk(
  'claims/searchClaims',
  async ({ query, filters }: { query: string; filters?: ClaimFilters }, { rejectWithValue }) => {
    try {
      const claims = await claimsService.searchClaims(query, filters);
      return claims;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to search claims');
    }
  }
);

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
  extraReducers: (builder) => {
    // Fetch claims
    builder
      .addCase(fetchClaims.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchClaims.fulfilled, (state, action) => {
        state.isLoading = false;
        state.claims = action.payload;
        state.filteredClaims = applyFilters(action.payload, state.filters);
      })
      .addCase(fetchClaims.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch claim by ID
    builder
      .addCase(fetchClaimById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchClaimById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedClaim = action.payload;
      })
      .addCase(fetchClaimById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Create claim
    builder
      .addCase(createClaim.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createClaim.fulfilled, (state, action) => {
        state.isLoading = false;
        state.claims.unshift(action.payload);
        state.filteredClaims = applyFilters(state.claims, state.filters);
      })
      .addCase(createClaim.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update claim
    builder
      .addCase(updateClaim.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateClaim.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.claims.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.claims[index] = action.payload;
          state.filteredClaims = applyFilters(state.claims, state.filters);
        }
        
        if (state.selectedClaim?.id === action.payload.id) {
          state.selectedClaim = action.payload;
        }
      })
      .addCase(updateClaim.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Confirm claim
    builder
      .addCase(confirmClaim.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(confirmClaim.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.claims.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.claims[index] = action.payload;
          state.filteredClaims = applyFilters(state.claims, state.filters);
        }
        
        if (state.selectedClaim?.id === action.payload.id) {
          state.selectedClaim = action.payload;
        }
      })
      .addCase(confirmClaim.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Cancel claim
    builder
      .addCase(cancelClaim.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(cancelClaim.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.claims.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.claims[index] = action.payload;
          state.filteredClaims = applyFilters(state.claims, state.filters);
        }
        
        if (state.selectedClaim?.id === action.payload.id) {
          state.selectedClaim = action.payload;
        }
      })
      .addCase(cancelClaim.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Complete claim
    builder
      .addCase(completeClaim.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(completeClaim.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.claims.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.claims[index] = action.payload;
          state.filteredClaims = applyFilters(state.claims, state.filters);
        }
        
        if (state.selectedClaim?.id === action.payload.id) {
          state.selectedClaim = action.payload;
        }
      })
      .addCase(completeClaim.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch claim stats
    builder
      .addCase(fetchClaimStats.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchClaimStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = action.payload;
      })
      .addCase(fetchClaimStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Search claims
    builder
      .addCase(searchClaims.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchClaims.fulfilled, (state, action) => {
        state.isLoading = false;
        state.claims = action.payload;
        state.filteredClaims = applyFilters(action.payload, state.filters);
      })
      .addCase(searchClaims.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Helper function to apply filters
const applyFilters = (claims: Claim[], filters: ClaimFilters): Claim[] => {
  let filtered = [...claims];
  
  // Status filter
  if (filters.status) {
    filtered = filtered.filter(claim => claim.status === filters.status);
  }
  
  // Date range filter
  if (filters.startDate && filters.endDate) {
    const startDate = new Date(filters.startDate);
    const endDate = new Date(filters.endDate);
    filtered = filtered.filter(claim => {
      const claimDate = new Date(claim.createdAt);
      return claimDate >= startDate && claimDate <= endDate;
    });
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