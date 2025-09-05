import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { PickupAssignment, ScheduleEvent, PickupStatus } from '../../types';
import pickupService from '../../services/pickupService';

// State interface
interface ScheduleState {
  pickups: PickupAssignment[];
  scheduledPickups: PickupAssignment[];
  inProgressPickups: PickupAssignment[];
  completedPickups: PickupAssignment[];
  selectedPickup: PickupAssignment | null;
  calendarEvents: ScheduleEvent[];
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: ScheduleState = {
  pickups: [],
  scheduledPickups: [],
  inProgressPickups: [],
  completedPickups: [],
  selectedPickup: null,
  calendarEvents: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchPickups = createAsyncThunk(
  'schedule/fetchPickups',
  async (filters: any = {}, { rejectWithValue }) => {
    try {
      const pickups = await pickupService.getPickupAssignments(filters);
      return pickups;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pickups');
    }
  }
);

export const fetchPickupById = createAsyncThunk(
  'schedule/fetchPickupById',
  async (id: string, { rejectWithValue }) => {
    try {
      const pickup = await pickupService.getPickupAssignmentById(id);
      return pickup;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch pickup');
    }
  }
);

export const updatePickupStatus = createAsyncThunk(
  'schedule/updatePickupStatus',
  async ({ id, status }: { id: string; status: PickupStatus }, { rejectWithValue }) => {
    try {
      const pickup = await pickupService.updatePickupAssignment(id, { status });
      return pickup;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update pickup status');
    }
  }
);



export const completePickup = createAsyncThunk(
  'schedule/completePickup',
  async (id: string, { rejectWithValue }) => {
    try {
      const pickup = await pickupService.completePickup(id);
      return pickup;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to complete pickup');
    }
  }
);

// Schedule slice
const scheduleSlice = createSlice({
  name: 'schedule',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setSelectedPickup: (state, action: PayloadAction<PickupAssignment | null>) => {
      state.selectedPickup = action.payload;
    },
    addPickup: (state, action: PayloadAction<PickupAssignment>) => {
      state.pickups.unshift(action.payload);
      updatePickupCategories(state);
    },
    updatePickup: (state, action: PayloadAction<Partial<PickupAssignment> & { id: string }>) => {
      const index = state.pickups.findIndex(p => p.id === action.payload.id);
      if (index !== -1) {
        state.pickups[index] = { ...state.pickups[index], ...action.payload };
        updatePickupCategories(state);
        
        if (state.selectedPickup?.id === action.payload.id) {
          state.selectedPickup = { ...state.selectedPickup, ...action.payload };
        }
      }
    },
    removePickup: (state, action: PayloadAction<string>) => {
      state.pickups = state.pickups.filter(p => p.id !== action.payload);
      updatePickupCategories(state);
      
      if (state.selectedPickup?.id === action.payload) {
        state.selectedPickup = null;
      }
    },
    setCalendarEvents: (state, action: PayloadAction<ScheduleEvent[]>) => {
      state.calendarEvents = action.payload;
    },
    addCalendarEvent: (state, action: PayloadAction<ScheduleEvent>) => {
      state.calendarEvents.push(action.payload);
    },
    updateCalendarEvent: (state, action: PayloadAction<Partial<ScheduleEvent> & { id: string }>) => {
      const index = state.calendarEvents.findIndex(e => e.id === action.payload.id);
      if (index !== -1) {
        state.calendarEvents[index] = { ...state.calendarEvents[index], ...action.payload };
      }
    },
    removeCalendarEvent: (state, action: PayloadAction<string>) => {
      state.calendarEvents = state.calendarEvents.filter(e => e.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    // Fetch pickups
    builder
      .addCase(fetchPickups.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPickups.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pickups = action.payload;
        updatePickupCategories(state);
        generateCalendarEvents(state);
      })
      .addCase(fetchPickups.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Fetch pickup by ID
    builder
      .addCase(fetchPickupById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchPickupById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.selectedPickup = action.payload;
      })
      .addCase(fetchPickupById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Update pickup status
    builder
      .addCase(updatePickupStatus.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updatePickupStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const pickupIndex = state.pickups.findIndex(p => p.id === action.payload.id);
        if (pickupIndex !== -1) {
          state.pickups[pickupIndex] = action.payload;
          updatePickupCategories(state);
          generateCalendarEvents(state);
        }
        
        if (state.selectedPickup?.id === action.payload.id) {
          state.selectedPickup = action.payload;
        }
      })
      .addCase(updatePickupStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    


    // Complete pickup
    builder
      .addCase(completePickup.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(completePickup.fulfilled, (state, action) => {
        state.isLoading = false;
        const pickupIndex = state.pickups.findIndex(p => p.id === action.payload.id);
        if (pickupIndex !== -1) {
          state.pickups[pickupIndex] = action.payload;
          updatePickupCategories(state);
          generateCalendarEvents(state);
        }
        
        if (state.selectedPickup?.id === action.payload.id) {
          state.selectedPickup = action.payload;
        }
      })
      .addCase(completePickup.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Helper function to update pickup categories
const updatePickupCategories = (state: ScheduleState) => {
  state.scheduledPickups = state.pickups.filter(p => p.status === 'ASSIGNED');
  state.inProgressPickups = state.pickups.filter(p => 
    p.status === 'EN_ROUTE' || p.status === 'PICKED_UP' || p.status === 'ARRIVED'
  );
  state.completedPickups = state.pickups.filter(p => p.status === 'COMPLETED');
};

// Helper function to generate calendar events from pickups
const generateCalendarEvents = (state: ScheduleState) => {
  const events: ScheduleEvent[] = [];
  
  state.pickups.forEach(pickup => {
    events.push({
      id: `pickup-${pickup.id}`,
      type: 'pickup',
      title: `Pickup: ${pickup.claim.donation.title}`,
      description: `Pickup from ${pickup.claim.donation.donor?.profile?.firstName} ${pickup.claim.donation.donor?.profile?.lastName} to ${pickup.claim.claimant?.profile?.firstName} ${pickup.claim.claimant?.profile?.lastName}`,
      startTime: pickup.assignedAt,
      endTime: new Date(new Date(pickup.assignedAt).getTime() + 60 * 60 * 1000).toISOString(), // 1 hour duration
      location: {
        id: pickup.claim.donation.address?.id || 'default',
        type: 'pickup',
        street: pickup.claim.donation.address?.street || 'Location not specified',
        city: pickup.claim.donation.address?.city || '',
        state: pickup.claim.donation.address?.state || '',
        country: pickup.claim.donation.address?.country || '',
        postalCode: pickup.claim.donation.address?.postalCode || '',
        latitude: pickup.claim.donation.address?.latitude || 0,
        longitude: pickup.claim.donation.address?.longitude || 0,
        landmark: pickup.claim.donation.address?.landmark || '',
        instructions: pickup.claim.donation.address?.instructions || '',
        isDefault: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      status: pickup.status === 'ASSIGNED' ? 'pending' :
              pickup.status === 'EN_ROUTE' || pickup.status === 'PICKED_UP' || pickup.status === 'ARRIVED' ? 'confirmed' :
              pickup.status === 'COMPLETED' ? 'completed' : 'cancelled',
      relatedId: pickup.id,
    });
  });
  
  state.calendarEvents = events;
};

// Export actions
export const {
  clearError,
  setSelectedPickup,
  addPickup,
  updatePickup,
  removePickup,
  setCalendarEvents,
  addCalendarEvent,
  updateCalendarEvent,
  removeCalendarEvent,
} = scheduleSlice.actions;

// Export reducer
export default scheduleSlice.reducer; 