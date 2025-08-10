import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { claimsService } from '../../services/claimsService';
import { Claim, ClaimFilters, ClaimStats, CreateClaimDto, UpdateClaimDto, ClaimStatus } from '../../types/claims';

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
      const response = await claimsService.getUserClaims(filters);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch claims';
      return rejectWithValue(message);
    }
  }
);

export const fetchClaimById = createAsyncThunk(
  'claims/fetchById',
  async (claimId: string, { rejectWithValue }) => {
    try {
      const response = await claimsService.getClaimById(claimId);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch claim';
      return rejectWithValue(message);
    }
  }
);

export const createClaim = createAsyncThunk(
  'claims/createClaim',
  async (claimData: CreateClaimDto, { rejectWithValue }) => {
    try {
      const response = await claimsService.createClaim(claimData);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create claim';
      return rejectWithValue(message);
    }
  }
);

export const updateClaim = createAsyncThunk(
  'claims/updateClaim',
  async ({ id, updateData }: { id: string; updateData: UpdateClaimDto }, { rejectWithValue }) => {
    try {
      const response = await claimsService.updateClaim(id, updateData);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update claim';
      return rejectWithValue(message);
    }
  }
);

export const deleteClaim = createAsyncThunk(
  'claims/deleteClaim',
  async (id: string, { rejectWithValue }) => {
    try {
      await claimsService.deleteClaim(id);
      return id;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to delete claim';
      return rejectWithValue(message);
    }
  }
);

export const approveClaim = createAsyncThunk(
  'claims/approveClaim',
  async (claimId: string, { rejectWithValue }) => {
    try {
      const response = await claimsService.confirmClaim(claimId, {});
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to approve claim';
      return rejectWithValue(message);
    }
  }
);

export const rejectClaim = createAsyncThunk(
  'claims/rejectClaim',
  async ({ claimId, reason }: { claimId: string; reason: string }, { rejectWithValue }) => {
    try {
      const response = await claimsService.rejectClaim(claimId, reason);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to reject claim';
      return rejectWithValue(message);
    }
  }
);

export const cancelClaim = createAsyncThunk(
  'claims/cancelClaim',
  async ({ claimId, reason }: { claimId: string; reason: string }, { rejectWithValue }) => {
    try {
      const response = await claimsService.cancelClaim(claimId, reason);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to cancel claim';
      return rejectWithValue(message);
    }
  }
);

export const fetchUserClaims = createAsyncThunk(
  'claims/fetchUserClaims',
  async (filters: ClaimFilters = {}, { rejectWithValue }) => {
    try {
      const response = await claimsService.getUserClaims(filters);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch user claims';
      return rejectWithValue(message);
    }
  }
);

export const fetchDonationClaims = createAsyncThunk(
  'claims/fetchDonationClaims',
  async (donationId: string, { rejectWithValue }) => {
    try {
      const response = await claimsService.getDonationClaims(donationId);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch donation claims';
      return rejectWithValue(message);
    }
  }
);

export const fetchClaimsStats = createAsyncThunk(
  'claims/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await claimsService.getClaimStats();
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch claims stats';
      return rejectWithValue(message);
    }
  }
);

// Claims slice
const claimsSlice = createSlice({
  name: 'claims',
  initialState,
  reducers: {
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
    updateClaimInList: (state, action: PayloadAction<Claim>) => {
      const updatedClaim = action.payload;
      const updateClaimInArray = (claims: Claim[]) => 
        claims.map(claim => claim.id === updatedClaim.id ? { ...claim, ...updatedClaim } : claim);
      
      state.claims = updateClaimInArray(state.claims);
      state.filteredClaims = applyFilters(state.claims, state.filters);
      
      if (state.selectedClaim?.id === updatedClaim.id) {
        state.selectedClaim = { ...state.selectedClaim, ...updatedClaim };
      }
    },
    removeClaim: (state, action: PayloadAction<string>) => {
      const claimId = action.payload;
      state.claims = state.claims.filter(claim => claim.id !== claimId);
      state.filteredClaims = state.filteredClaims.filter(claim => claim.id !== claimId);
      
      if (state.selectedClaim?.id === claimId) {
        state.selectedClaim = null;
      }
    },
    updateClaimStatus: (state, action: PayloadAction<{ id: string; status: ClaimStatus }>) => {
      const { id, status } = action.payload;
      const updateClaimInArray = (claims: Claim[]) => 
        claims.map(claim => claim.id === id ? { ...claim, status } : claim);
      
      state.claims = updateClaimInArray(state.claims);
      state.filteredClaims = applyFilters(state.claims, state.filters);
      
      if (state.selectedClaim?.id === id) {
        state.selectedClaim = { ...state.selectedClaim, status };
      }
    },
    clearError: (state) => {
      state.error = null;
    },
    resetClaims: () => {
      return { ...initialState };
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Claims
      .addCase(fetchClaims.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchClaims.fulfilled, (state, action) => {
        state.isLoading = false;
        state.claims = action.payload;
        state.filteredClaims = applyFilters(state.claims, state.filters);
      })
      .addCase(fetchClaims.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      
      // Fetch Claim by ID
      .addCase(fetchClaimById.fulfilled, (state, action) => {
        state.selectedClaim = action.payload;
      })
      
      // Create Claim
      .addCase(createClaim.fulfilled, (state, action) => {
        const newClaim = action.payload;
        state.claims.unshift(newClaim);
        state.filteredClaims = applyFilters(state.claims, state.filters);
      })
      
      // Update Claim
      .addCase(updateClaim.fulfilled, (state, action) => {
        const updatedClaim = action.payload;
        const updateClaimInArray = (claims: Claim[]) => 
          claims.map(claim => claim.id === updatedClaim.id ? { ...claim, ...updatedClaim } : claim);
        
        state.claims = updateClaimInArray(state.claims);
        state.filteredClaims = applyFilters(state.claims, state.filters);
        
        if (state.selectedClaim?.id === updatedClaim.id) {
          state.selectedClaim = { ...state.selectedClaim, ...updatedClaim };
        }
      })
      
      // Delete Claim
      .addCase(deleteClaim.fulfilled, (state, action) => {
        const claimId = action.payload;
        state.claims = state.claims.filter(claim => claim.id !== claimId);
        state.filteredClaims = state.filteredClaims.filter(claim => claim.id !== claimId);
        
        if (state.selectedClaim?.id === claimId) {
          state.selectedClaim = null;
        }
      })
      
      // Approve Claim
      .addCase(approveClaim.fulfilled, (state, action) => {
        const approvedClaim = action.payload;
        const updateClaimInArray = (claims: Claim[]) => 
          claims.map(claim => claim.id === approvedClaim.id ? { ...claim, ...approvedClaim } : claim);
        
        state.claims = updateClaimInArray(state.claims);
        state.filteredClaims = applyFilters(state.claims, state.filters);
        
        if (state.selectedClaim?.id === approvedClaim.id) {
          state.selectedClaim = { ...state.selectedClaim, ...approvedClaim };
        }
      })
      
      // Reject Claim
      .addCase(rejectClaim.fulfilled, (state, action) => {
        const rejectedClaim = action.payload;
        const updateClaimInArray = (claims: Claim[]) => 
          claims.map(claim => claim.id === rejectedClaim.id ? { ...claim, ...rejectedClaim } : claim);
        
        state.claims = updateClaimInArray(state.claims);
        state.filteredClaims = applyFilters(state.claims, state.filters);
        
        if (state.selectedClaim?.id === rejectedClaim.id) {
          state.selectedClaim = { ...state.selectedClaim, ...rejectedClaim };
        }
      })
      
      // Cancel Claim
      .addCase(cancelClaim.fulfilled, (state, action) => {
        const cancelledClaim = action.payload;
        const updateClaimInArray = (claims: Claim[]) => 
          claims.map(claim => claim.id === cancelledClaim.id ? { ...claim, ...cancelledClaim } : claim);
        
        state.claims = updateClaimInArray(state.claims);
        state.filteredClaims = applyFilters(state.claims, state.filters);
        
        if (state.selectedClaim?.id === cancelledClaim.id) {
          state.selectedClaim = { ...state.selectedClaim, ...cancelledClaim };
        }
      })
      
      // Fetch User Claims
      .addCase(fetchUserClaims.fulfilled, (state, action) => {
        state.claims = action.payload;
        state.filteredClaims = applyFilters(state.claims, state.filters);
      })
      
      // Fetch Donation Claims
      .addCase(fetchDonationClaims.fulfilled, (state, action) => {
        state.claims = action.payload;
        state.filteredClaims = applyFilters(state.claims, state.filters);
      })
      
      // Fetch Claims Stats
      .addCase(fetchClaimsStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  },
});

// Helper function to apply filters
function applyFilters(claims: Claim[], filters: ClaimFilters): Claim[] {
  let filtered = [...claims];
  
  if (filters.status) {
    filtered = filtered.filter(c => c.status === filters.status);
  }
  
  if (filters.userId) {
    filtered = filtered.filter(c => c.userId === filters.userId);
  }
  
  if (filters.donationId) {
    filtered = filtered.filter(c => c.donationId === filters.donationId);
  }
  
  if (filters.dateFrom) {
    filtered = filtered.filter(c => new Date(c.createdAt) >= new Date(filters.dateFrom!));
  }
  
  if (filters.dateTo) {
    filtered = filtered.filter(c => new Date(c.createdAt) <= new Date(filters.dateTo!));
  }
  
  return filtered;
}

export const {
  setFilters,
  clearFilters,
  setSelectedClaim,
  addClaim,
  updateClaimInList,
  removeClaim,
  updateClaimStatus,
  clearError,
  resetClaims,
} = claimsSlice.actions;

export default claimsSlice.reducer;
