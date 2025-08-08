import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { claimsService } from '../../services/claimsService';

// State interface
interface ClaimsState {
  claims: any[];
  filteredClaims: any[];
  selectedClaim: any | null;
  filters: any;
  stats: any | null;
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
  async (filters: any = {}, { rejectWithValue }) => {
    try {
      const response = await claimsService.getClaims(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch claims');
    }
  }
);

export const fetchClaimById = createAsyncThunk(
  'claims/fetchById',
  async (claimId: string, { rejectWithValue }) => {
    try {
      const response = await claimsService.getClaimById(claimId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch claim');
    }
  }
);

export const createClaim = createAsyncThunk(
  'claims/createClaim',
  async (claimData: any, { rejectWithValue }) => {
    try {
      const response = await claimsService.createClaim(claimData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create claim');
    }
  }
);

export const updateClaim = createAsyncThunk(
  'claims/updateClaim',
  async ({ id, updateData }: { id: string; updateData: any }, { rejectWithValue }) => {
    try {
      const response = await claimsService.updateClaim(id, updateData);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update claim');
    }
  }
);

export const deleteClaim = createAsyncThunk(
  'claims/deleteClaim',
  async (id: string, { rejectWithValue }) => {
    try {
      await claimsService.deleteClaim(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete claim');
    }
  }
);

export const approveClaim = createAsyncThunk(
  'claims/approveClaim',
  async (claimId: string, { rejectWithValue }) => {
    try {
      const response = await claimsService.approveClaim(claimId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to approve claim');
    }
  }
);

export const rejectClaim = createAsyncThunk(
  'claims/rejectClaim',
  async ({ claimId, reason }: { claimId: string; reason: string }, { rejectWithValue }) => {
    try {
      const response = await claimsService.rejectClaim(claimId, reason);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to reject claim');
    }
  }
);

export const cancelClaim = createAsyncThunk(
  'claims/cancelClaim',
  async (claimId: string, { rejectWithValue }) => {
    try {
      const response = await claimsService.cancelClaim(claimId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to cancel claim');
    }
  }
);

export const fetchUserClaims = createAsyncThunk(
  'claims/fetchUserClaims',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await claimsService.getUserClaims(userId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch user claims');
    }
  }
);

export const fetchDonationClaims = createAsyncThunk(
  'claims/fetchDonationClaims',
  async (donationId: string, { rejectWithValue }) => {
    try {
      const response = await claimsService.getDonationClaims(donationId);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch donation claims');
    }
  }
);

export const fetchClaimsStats = createAsyncThunk(
  'claims/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await claimsService.getClaimsStats();
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch claims stats');
    }
  }
);

// Claims slice
const claimsSlice = createSlice({
  name: 'claims',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<any>) => {
      state.filters = action.payload;
      state.filteredClaims = applyFilters(state.claims, action.payload);
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredClaims = state.claims;
    },
    setSelectedClaim: (state, action: PayloadAction<any | null>) => {
      state.selectedClaim = action.payload;
    },
    addClaim: (state, action: PayloadAction<any>) => {
      state.claims.unshift(action.payload);
      state.filteredClaims = applyFilters(state.claims, state.filters);
    },
    updateClaimInList: (state, action: PayloadAction<any>) => {
      const updatedClaim = action.payload;
      const updateClaimInArray = (claims: any[]) => 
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
    updateClaimStatus: (state, action: PayloadAction<{ id: string; status: string }>) => {
      const { id, status } = action.payload;
      const updateClaimInArray = (claims: any[]) => 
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
    resetClaims: (state) => {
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
        state.claims = action.payload.data || action.payload;
        state.filteredClaims = applyFilters(state.claims, state.filters);
        if (action.payload.pagination) {
          state.pagination = action.payload.pagination;
        }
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
        const updateClaimInArray = (claims: any[]) => 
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
        const updateClaimInArray = (claims: any[]) => 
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
        const updateClaimInArray = (claims: any[]) => 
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
        const updateClaimInArray = (claims: any[]) => 
          claims.map(claim => claim.id === cancelledClaim.id ? { ...claim, ...cancelledClaim } : claim);
        
        state.claims = updateClaimInArray(state.claims);
        state.filteredClaims = applyFilters(state.claims, state.filters);
        
        if (state.selectedClaim?.id === cancelledClaim.id) {
          state.selectedClaim = { ...state.selectedClaim, ...cancelledClaim };
        }
      })
      
      // Fetch User Claims
      .addCase(fetchUserClaims.fulfilled, (state, action) => {
        state.claims = action.payload.data || action.payload;
        state.filteredClaims = applyFilters(state.claims, state.filters);
      })
      
      // Fetch Donation Claims
      .addCase(fetchDonationClaims.fulfilled, (state, action) => {
        state.claims = action.payload.data || action.payload;
        state.filteredClaims = applyFilters(state.claims, state.filters);
      })
      
      // Fetch Claims Stats
      .addCase(fetchClaimsStats.fulfilled, (state, action) => {
        state.stats = action.payload;
      });
  },
});

// Helper function to apply filters
function applyFilters(claims: any[], filters: any): any[] {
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
    filtered = filtered.filter(c => new Date(c.createdAt) >= new Date(filters.dateFrom));
  }
  
  if (filters.dateTo) {
    filtered = filtered.filter(c => new Date(c.createdAt) <= new Date(filters.dateTo));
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
