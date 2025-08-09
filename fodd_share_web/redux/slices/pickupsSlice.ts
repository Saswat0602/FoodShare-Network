import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { pickupService } from '@/services/pickupService';
import { PickupStatus } from '@/types/pickups';

export interface Pickup {
  id: string;
  claimId: string;
  donationId: string;
  donorId: string;
  recipientId: string;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  scheduledDate: string;
  scheduledTime: string;
  actualDate?: string;
  actualTime?: string;
  pickupAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  notes?: string;
  donor: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    rating?: number;
  };
  recipient: {
    id: string;
    name: string;
    email: string;
    phone?: string;
  };
  donation: {
    id: string;
    title: string;
    description: string;
    image?: string;
    category: string;
    quantity: number;
    unit: string;
  };
  claim: {
    id: string;
    requestedQuantity: number;
    urgencyLevel: 'low' | 'medium' | 'high';
    intendedUse: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface PickupsState {
  pickups: Pickup[];
  filteredPickups: Pickup[];
  currentPickup: Pickup | null;
  isLoading: boolean;
  error: string | null;
  filters: {
    status?: string;
    search?: string;
    dateFrom?: string;
    dateTo?: string;
  };
}

const initialState: PickupsState = {
  pickups: [],
  filteredPickups: [],
  currentPickup: null,
  isLoading: false,
  error: null,
  filters: {},
};

// Async thunks
export const fetchPickups = createAsyncThunk(
  'pickups/fetchPickups',
  async (params: Record<string, unknown> = {}, { rejectWithValue }) => {
    try {
      const response = await pickupService.getPickupAssignments(params);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch pickups';
      return rejectWithValue(message);
    }
  }
);

export const fetchPickupById = createAsyncThunk(
  'pickups/fetchPickupById',
  async (pickupId: string, { rejectWithValue }) => {
    try {
      const response = await pickupService.getPickupAssignmentById(pickupId);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to fetch pickup';
      return rejectWithValue(message);
    }
  }
);

export const updatePickupStatus = createAsyncThunk(
  'pickups/updatePickupStatus',
  async ({ pickupId, status }: { pickupId: string; status: PickupStatus }, { rejectWithValue }) => {
    try {
      const response = await pickupService.updatePickupAssignment(pickupId, { status });
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update pickup status';
      return rejectWithValue(message);
    }
  }
);

export const createPickup = createAsyncThunk(
  'pickups/createPickup',
  async (pickupData: Partial<Pickup> & { id: string }, { rejectWithValue }) => {
    try {
      // No explicit create API in current service; use assignments update if needed
      const response = await pickupService.updatePickupAssignment(pickupData.id, pickupData);
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to create pickup';
      return rejectWithValue(message);
    }
  }
);

export const cancelPickup = createAsyncThunk(
  'pickups/cancelPickup',
  async ({ pickupId, reason }: { pickupId: string; reason?: string }, { rejectWithValue }) => {
    try {
      const response = await pickupService.updatePickupAssignment(pickupId, { status: 'CANCELLED' });
      return response;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to cancel pickup';
      return rejectWithValue(message);
    }
  }
);

const pickupsSlice = createSlice({
  name: 'pickups',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<any>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.filteredPickups = applyFilters(state.pickups, state.filters);
    },
    clearFilters: (state) => {
      state.filters = {};
      state.filteredPickups = state.pickups;
    },
    setCurrentPickup: (state, action: PayloadAction<Pickup | null>) => {
      state.currentPickup = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch pickups
      .addCase(fetchPickups.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPickups.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pickups = action.payload;
        state.filteredPickups = applyFilters(action.payload, state.filters);
      })
      .addCase(fetchPickups.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Fetch pickup by ID
      .addCase(fetchPickupById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPickupById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentPickup = action.payload;
      })
      .addCase(fetchPickupById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update pickup status
      .addCase(updatePickupStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePickupStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const updatedPickup = action.payload;
        state.pickups = state.pickups.map(pickup => 
          pickup.id === updatedPickup.id ? updatedPickup : pickup
        );
        state.filteredPickups = applyFilters(state.pickups, state.filters);
        if (state.currentPickup?.id === updatedPickup.id) {
          state.currentPickup = updatedPickup;
        }
      })
      .addCase(updatePickupStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create pickup
      .addCase(createPickup.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPickup.fulfilled, (state, action) => {
        state.isLoading = false;
        const newPickup = action.payload;
        state.pickups.unshift(newPickup);
        state.filteredPickups = applyFilters(state.pickups, state.filters);
      })
      .addCase(createPickup.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Cancel pickup
      .addCase(cancelPickup.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(cancelPickup.fulfilled, (state, action) => {
        state.isLoading = false;
        const cancelledPickup = action.payload;
        state.pickups = state.pickups.map(pickup => 
          pickup.id === cancelledPickup.id ? cancelledPickup : pickup
        );
        state.filteredPickups = applyFilters(state.pickups, state.filters);
        if (state.currentPickup?.id === cancelledPickup.id) {
          state.currentPickup = cancelledPickup;
        }
      })
      .addCase(cancelPickup.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Helper function to apply filters
const applyFilters = (pickups: Pickup[], filters: any): Pickup[] => {
  let filtered = [...pickups];

  if (filters.status && filters.status !== 'all') {
    filtered = filtered.filter(pickup => pickup.status === filters.status);
  }

  if (filters.search) {
    const searchTerm = filters.search.toLowerCase();
    filtered = filtered.filter(pickup => 
      pickup.donation.title.toLowerCase().includes(searchTerm) ||
      pickup.donor.name.toLowerCase().includes(searchTerm) ||
      pickup.recipient.name.toLowerCase().includes(searchTerm) ||
      pickup.pickupAddress.city.toLowerCase().includes(searchTerm)
    );
  }

  if (filters.dateFrom) {
    filtered = filtered.filter(pickup => 
      new Date(pickup.scheduledDate) >= new Date(filters.dateFrom)
    );
  }

  if (filters.dateTo) {
    filtered = filtered.filter(pickup => 
      new Date(pickup.scheduledDate) <= new Date(filters.dateTo)
    );
  }

  return filtered;
};

export const { setFilters, clearFilters, setCurrentPickup, clearError } = pickupsSlice.actions;
export default pickupsSlice.reducer;
