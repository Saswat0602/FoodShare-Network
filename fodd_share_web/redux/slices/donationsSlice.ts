import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Donation, DonationFilters, DonationStatus } from '../../types';
import { dummyDonations, getAvailableDonations, getDonationById } from '../../data/donations';

// State interface
interface DonationsState {
  donations: Donation[];
  filteredDonations: Donation[];
  selectedDonation: Donation | null;
  filters: DonationFilters;
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: DonationsState = {
  donations: [],
  filteredDonations: [],
  selectedDonation: null,
  filters: {},
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchDonations = createAsyncThunk(
  'donations/fetchDonations',
  async (_, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      return dummyDonations;
    } catch (error) {
      return rejectWithValue('Failed to fetch donations');
    }
  }
);

export const fetchDonationById = createAsyncThunk(
  'donations/fetchDonationById',
  async (id: string, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      const donation = getDonationById(id);
      if (!donation) {
        throw new Error('Donation not found');
      }
      return donation;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch donation');
    }
  }
);

export const createDonation = createAsyncThunk(
  'donations/createDonation',
  async (donationData: Omit<Donation, 'id' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newDonation: Donation = {
        ...donationData,
        id: `donation-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      return newDonation;
    } catch (error) {
      return rejectWithValue('Failed to create donation');
    }
  }
);

export const updateDonationStatus = createAsyncThunk(
  'donations/updateStatus',
  async ({ id, status, claimedBy }: { id: string; status: DonationStatus; claimedBy?: string }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 600));
      
      return { id, status, claimedBy, updatedAt: new Date().toISOString() };
    } catch (error) {
      return rejectWithValue('Failed to update donation status');
    }
  }
);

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
    updateDonation: (state, action: PayloadAction<Partial<Donation> & { id: string }>) => {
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
  extraReducers: (builder) => {
    // Fetch donations
    builder
      .addCase(fetchDonations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDonations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.donations = action.payload;
        state.filteredDonations = applyFilters(action.payload, state.filters);
      })
      .addCase(fetchDonations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Fetch donation by ID
    builder
      .addCase(fetchDonationById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDonationById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedDonation = action.payload;
      })
      .addCase(fetchDonationById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Create donation
    builder
      .addCase(createDonation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createDonation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.donations.unshift(action.payload);
        state.filteredDonations = applyFilters(state.donations, state.filters);
      })
      .addCase(createDonation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Update donation status
    builder
      .addCase(updateDonationStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateDonationStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const { id, status, claimedBy, updatedAt } = action.payload;
        
        const donationIndex = state.donations.findIndex(d => d.id === id);
        if (donationIndex !== -1) {
          state.donations[donationIndex] = {
            ...state.donations[donationIndex],
            status,
            claimedBy,
            updatedAt,
          };
          state.filteredDonations = applyFilters(state.donations, state.filters);
        }
        
        if (state.selectedDonation?.id === id) {
          state.selectedDonation = {
            ...state.selectedDonation,
            status,
            claimedBy,
            updatedAt,
          };
        }
      })
      .addCase(updateDonationStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Helper function to apply filters
const applyFilters = (donations: Donation[], filters: DonationFilters): Donation[] => {
  let filtered = [...donations];
  
  // Search filter
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(donation =>
      donation.title.toLowerCase().includes(searchLower) ||
      donation.description.toLowerCase().includes(searchLower) ||
      (donation.donor.fullName?.toLowerCase() || '').includes(searchLower)
    );
  }
  
  // Category filter
  if (filters.categories && filters.categories.length > 0) {
    filtered = filtered.filter(donation => filters.categories!.includes(donation.category));
  }
  
  // Distance filter (simplified - in real app would calculate actual distance)
  if (filters.distance) {
    // For demo purposes, we'll just filter by a simple criteria
    filtered = filtered.slice(0, Math.floor(filtered.length * (filters.distance / 10)));
  }
  
  // Expiry time filter
  if (filters.expiryTime) {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekFromNow = new Date(now);
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    
    filtered = filtered.filter(donation => {
      const expiryDate = new Date(donation.expiryDate);
      switch (filters.expiryTime) {
        case 'today':
          return expiryDate.toDateString() === now.toDateString();
        case 'tomorrow':
          return expiryDate.toDateString() === tomorrow.toDateString();
        case 'week':
          return expiryDate <= weekFromNow;
        default:
          return true;
      }
    });
  }
  
  // Donor rating filter
  if (filters.donorRating) {
    filtered = filtered.filter(donation => (donation.donor.rating || 0) >= filters.donorRating!);
  }
  
  // Sort filter
  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'nearest':
        // In real app, would sort by actual distance
        break;
      case 'latest':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'expiring_soon':
        filtered.sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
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
  updateDonation,
  removeDonation,
} = donationsSlice.actions;

// Export reducer
export default donationsSlice.reducer; 