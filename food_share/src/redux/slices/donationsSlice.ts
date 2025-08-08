import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Donation, DonationFilters, DonationStatus } from '../../types';
import donationsService, { DonationsResponse } from '../../services/donationsService';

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

// Async thunks
export const fetchDonations = createAsyncThunk(
  'donations/fetchDonations',
  async (filters: DonationFilters = {}, { rejectWithValue }) => {
    try {
      const response: DonationsResponse = await donationsService.getDonations(filters);
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch donations');
    }
  }
);

export const fetchNearbyDonations = createAsyncThunk(
  'donations/fetchNearbyDonations',
  async ({ latitude, longitude, radius, filters }: {
    latitude: number;
    longitude: number;
    radius: number;
    filters: DonationFilters;
  }, { rejectWithValue }) => {
    try {
      const response: DonationsResponse = await donationsService.getNearbyDonations(
        latitude,
        longitude,
        radius,
        filters
      );
      return response;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch nearby donations');
    }
  }
);

export const fetchDonationById = createAsyncThunk(
  'donations/fetchDonationById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await donationsService.getDonationById(id);
      return response.donation;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch donation');
    }
  }
);

export const createDonation = createAsyncThunk(
  'donations/createDonation',
  async (donationData: any, { rejectWithValue }) => {
    try {
      const response = await donationsService.createDonation(donationData);
      return response.donation;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create donation');
    }
  }
);

export const updateDonation = createAsyncThunk(
  'donations/updateDonation',
  async ({ id, donationData }: { id: string; donationData: any }, { rejectWithValue }) => {
    try {
      const response = await donationsService.updateDonation(id, donationData);
      return response.donation;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update donation');
    }
  }
);

export const deleteDonation = createAsyncThunk(
  'donations/deleteDonation',
  async (id: string, { rejectWithValue }) => {
    try {
      await donationsService.deleteDonation(id);
      return id;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete donation');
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
  extraReducers: (builder) => {
    // Fetch donations
    builder
      .addCase(fetchDonations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchDonations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.donations = action.payload.donations;
        state.filteredDonations = applyFilters(action.payload.donations, state.filters);
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchDonations.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Fetch nearby donations
    builder
      .addCase(fetchNearbyDonations.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchNearbyDonations.fulfilled, (state, action) => {
        state.isLoading = false;
        state.donations = action.payload.donations;
        state.filteredDonations = applyFilters(action.payload.donations, state.filters);
        state.pagination = action.payload.pagination;
      })
      .addCase(fetchNearbyDonations.rejected, (state, action) => {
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

    // Update donation
    builder
      .addCase(updateDonation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateDonation.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.donations.findIndex(d => d.id === action.payload.id);
        if (index !== -1) {
          state.donations[index] = action.payload;
          state.filteredDonations = applyFilters(state.donations, state.filters);
        }
        
        if (state.selectedDonation?.id === action.payload.id) {
          state.selectedDonation = action.payload;
        }
      })
      .addCase(updateDonation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete donation
    builder
      .addCase(deleteDonation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteDonation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.donations = state.donations.filter(d => d.id !== action.payload);
        state.filteredDonations = applyFilters(state.donations, state.filters);
        
        if (state.selectedDonation?.id === action.payload) {
          state.selectedDonation = null;
        }
      })
      .addCase(deleteDonation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });


  },
});

// Helper function to apply filters with safety checks
const applyFilters = (donations: Donation[] | null | undefined, filters: DonationFilters): Donation[] => {
  if (!Array.isArray(donations)) {
    console.warn('applyFilters: donations is not an array', donations);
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
      const donorName = donation.donor?.fullName?.toLowerCase() || '';
      
      return title.includes(searchLower) || 
             description.includes(searchLower) || 
             donorName.includes(searchLower);
    });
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
  updateDonationInState,
  removeDonation,
} = donationsSlice.actions;

// Export reducer
export default donationsSlice.reducer; 