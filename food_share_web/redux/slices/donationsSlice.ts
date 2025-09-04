import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Donation, DonationFilters, CreateDonationData, UpdateDonationData } from '../../types';
import donationsService from '../../services/donationsService';
import { DonationsResponse } from '../../types/donations';
import { getErrorMessage } from '../../utils/errorUtils';

// State interface
interface DonationsState {
  donations: Donation[];
  filteredDonations: Donation[];
  selectedDonation: Donation | null;
  filters: DonationFilters;
  isLoading: boolean;
  error: string | null;
  pagination: {
    // Cursor-based pagination
    cursor?: string;
    hasNextPage?: boolean;
    limit?: number;
    
    // Legacy pagination
    page?: number;
    total?: number;
    totalPages?: number;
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
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch donations'));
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
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch nearby donations'));
    }
  }
);

export const fetchDonationById = createAsyncThunk(
  'donations/fetchDonationById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await donationsService.getDonationById(id);
      return response.donation;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to fetch donation'));
    }
  }
);

export const createDonation = createAsyncThunk(
  'donations/createDonation',
  async (donationData: CreateDonationData, { rejectWithValue }) => {
    try {
      const response = await donationsService.createDonation(donationData);
      return response.donation;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to create donation'));
    }
  }
);

export const updateDonation = createAsyncThunk(
  'donations/updateDonation',
  async ({ id, donationData }: { id: string; donationData: UpdateDonationData }, { rejectWithValue }) => {
    try {
      const response = await donationsService.updateDonation(id, donationData);
      return response.donation;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to update donation'));
    }
  }
);

export const deleteDonation = createAsyncThunk(
  'donations/deleteDonation',
  async (id: string, { rejectWithValue }) => {
    try {
      await donationsService.deleteDonation(id);
      return id;
    } catch (error: unknown) {
      return rejectWithValue(getErrorMessage(error, 'Failed to delete donation'));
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

// Helper function to apply filters
const applyFilters = (donations: Donation[], filters: DonationFilters): Donation[] => {
  let filtered = [...donations];
  
  // Search filter
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    filtered = filtered.filter(donation =>
      donation.title.toLowerCase().includes(searchLower) ||
      donation.description.toLowerCase().includes(searchLower) ||
      (donation.donor.profile?.displayName?.toLowerCase() || '').includes(searchLower)
    );
  }
  
  // Category filter
  if (filters.category && (Array.isArray(filters.category) ? filters.category.length > 0 : true)) {
    filtered = filtered.filter(donation => {
      // Convert BackendFoodCategory to FoodCategory for filtering
      const categoryMap: Record<string, string> = {
        'GRAINS_CEREALS': 'pantry',
        'FRUITS_VEGETABLES': 'fruits',
        'DAIRY_PRODUCTS': 'dairy',
        'MEAT_SEAFOOD': 'meals',
        'BAKERY_ITEMS': 'bread',
        'PREPARED_MEALS': 'meals',
        'PACKAGED_FOODS': 'canned',
        'BEVERAGES': 'beverages',
        'FROZEN_FOODS': 'frozen',
        'CONDIMENTS_SPICES': 'pantry',
        'OTHER': 'other'
      };
      const frontendCategory = categoryMap[donation.category] || 'other';
      const categoriesToCheck = Array.isArray(filters.category) ? filters.category : [filters.category];
      return categoriesToCheck.includes(frontendCategory as any);
    });
  }
  
  // Distance filter (simplified - in real app would calculate actual distance)
  if (filters.radius) {
    // For demo purposes, we'll just filter by a simple criteria
    filtered = filtered.slice(0, Math.floor(filtered.length * (filters.radius / 10)));
  }
  
  // Expiry status filter
  if (filters.expiryStatus) {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekFromNow = new Date(now);
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    
    filtered = filtered.filter(donation => {
      if (!donation.expiryDate) return false;
      const expiryDate = new Date(donation.expiryDate);
      switch (filters.expiryStatus) {
        case 'expired':
          return expiryDate < now;
        case 'not_expired':
          return expiryDate >= now;
        case 'expiring_soon':
          return expiryDate >= now && expiryDate <= weekFromNow;
        default:
          return true;
      }
    });
  }
  
  // Donor rating filter - disabled since donor object doesn't have rating property
  // if (filters.donorRating) {
  //   filtered = filtered.filter(donation => (donation.donor.rating || 0) >= filters.donorRating!);
  // }
  
  // Sort filter
  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'distance':
        // In real app, would sort by actual distance
        break;
      case 'publishedAt':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'createdAt':
        filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'expiryDate':
        filtered.sort((a, b) => {
          const aDate = a.expiryDate ? new Date(a.expiryDate).getTime() : Infinity;
          const bDate = b.expiryDate ? new Date(b.expiryDate).getTime() : Infinity;
          return aDate - bDate;
        });
        break;
      case 'urgency':
        // Sort by urgency level (HIGH > MEDIUM > LOW)
        const urgencyOrder: Record<string, number> = { 'HIGH': 3, 'MEDIUM': 2, 'LOW': 1, 'CRITICAL': 4 };
        filtered.sort((a, b) => (urgencyOrder[b.urgency] || 0) - (urgencyOrder[a.urgency] || 0));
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

// Export alias for search functionality
export const searchDonations = fetchDonations;

// Export reducer
export default donationsSlice.reducer; 