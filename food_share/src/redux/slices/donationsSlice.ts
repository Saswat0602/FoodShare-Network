import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Donation, DonationFilters } from '../../types';
import { logger } from '../../utils/logger';

// State interface
interface DonationsState {
  donations: Donation[];
  filteredDonations: Donation[];
  selectedDonation: Donation | null;
  filters: DonationFilters;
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
const initialState: DonationsState = {
  donations: [],
  filteredDonations: [],
  selectedDonation: null,
  filters: {},
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  },
};

// Removed thunks – RTK Query handles server state for donations



// Donations slice
const donationsSlice = createSlice({
  name: 'donations',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setFilters: (state, action: PayloadAction<DonationFilters>) => {
      state.filters = action.payload;
      // Apply filters to donations
      state.filteredDonations = applyFilters(state.donations, action.payload);
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredDonations = state.donations;
    },
    setSelectedDonation: (state, action: PayloadAction<Donation | null>) => {
      state.selectedDonation = action.payload;
    },
    addDonation: (state, action: PayloadAction<Donation>) => {
      state.donations.unshift(action.payload);
      state.filteredDonations = applyFilters(state.donations, state.filters);
    },
    updateDonationInState: (state, action: PayloadAction<Partial<Donation> & { id: string }>) => {
      const index = state.donations.findIndex(d => d.id === action.payload.id);
      if (index !== -1) {
        state.donations[index] = { ...state.donations[index], ...action.payload };
        state.filteredDonations = applyFilters(state.donations, state.filters);
        
        if (state.selectedDonation?.id === action.payload.id) {
          state.selectedDonation = { ...state.selectedDonation, ...action.payload };
        }
      }
    },
    removeDonation: (state, action: PayloadAction<string>) => {
      state.donations = state.donations.filter(d => d.id !== action.payload);
      state.filteredDonations = applyFilters(state.donations, state.filters);
      
      if (state.selectedDonation?.id === action.payload) {
        state.selectedDonation = null;
      }
    },
  },
  extraReducers: () => {
    // RTK Query manages donations server state. Keep UI reducers only.
  },
});

// Helper function to apply filters with safety checks
const applyFilters = (donations: Donation[] | null | undefined, filters: DonationFilters): Donation[] => {
  if (!Array.isArray(donations)) {
    logger.warn('applyFilters: donations is not an array', donations);
    return [];
  }
  
  let filtered = [...donations];
  
  // Search filter with safe property access
  if (filters.search && typeof filters.search === 'string') {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(donation => {
      if (!donation) return false;
      
      const title = donation.title?.toLowerCase() || '';
      const description = donation.description?.toLowerCase() || '';
      const donorName = donation.donor?.profile?.displayName?.toLowerCase() || '';
      
      return title.includes(searchLower) || 
             description.includes(searchLower) || 
             donorName.includes(searchLower);
    });
  }
  
  // Category filter (single)
  if (filters.category) {
    filtered = filtered.filter(donation => donation.category === filters.category);
  }
  
  // Sort filter
  const sortBy = (filters as any).sortBy as 'nearest' | 'latest' | 'expiring_soon' | undefined;
  if (sortBy) {
    switch (sortBy) {
      case 'nearest':
        // In real app, would sort by actual distance
        break;
      case 'latest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'expiring_soon':
        filtered.sort((a, b) => new Date(a.expiryDate || 0).getTime() - new Date(b.expiryDate || 0).getTime());
        break;
    }
  }
  
  return filtered;
};

// Export actions
export const {
  clearError,
  setFilters,
  clearFilters,
  setSelectedDonation,
  addDonation,
  updateDonationInState,
  removeDonation,
} = donationsSlice.actions;

// Export reducer
export default donationsSlice.reducer; 