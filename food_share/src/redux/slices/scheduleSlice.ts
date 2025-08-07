import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { PickupAssignment, ScheduleEvent, PickupStatus } from '../../types';
import { dummyPickups, getPickupsByStatus } from '../../data/pickups';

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
  async (_, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      return dummyPickups;
    } catch (error) {
      return rejectWithValue('Failed to fetch pickups');
    }
  }
);

export const fetchPickupById = createAsyncThunk(
  'schedule/fetchPickupById',
  async (id: string, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      const pickup = dummyPickups.find(p => p.id === id);
      if (!pickup) {
        throw new Error('Pickup not found');
      }
      return pickup;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch pickup');
    }
  }
);

export const updatePickupStatus = createAsyncThunk(
  'schedule/updatePickupStatus',
  async ({ id, status }: { id: string; status: PickupStatus }, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 600));
      
      const completedAt = status === 'COMPLETED' ? new Date().toISOString() : undefined;
      
      return { id, status, completedAt, updatedAt: new Date().toISOString() };
    } catch (error) {
      return rejectWithValue('Failed to update pickup status');
    }
  }
);

export const createPickup = createAsyncThunk(
  'schedule/createPickup',
  async (pickupData: Omit<PickupAssignment, 'id' | 'createdAt' | 'updatedAt'>, { rejectWithValue }) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newPickup: PickupAssignment = {
        ...pickupData,
        id: `pickup-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      return newPickup;
    } catch (error) {
      return rejectWithValue('Failed to create pickup');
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
        const { id, status, completedAt, updatedAt } = action.payload;
        
        const pickupIndex = state.pickups.findIndex(p => p.id === id);
        if (pickupIndex !== -1) {
          state.pickups[pickupIndex] = {
            ...state.pickups[pickupIndex],
            status,
            completedAt,
            updatedAt,
          };
          updatePickupCategories(state);
          generateCalendarEvents(state);
        }
        
        if (state.selectedPickup?.id === id) {
          state.selectedPickup = {
            ...state.selectedPickup,
            status,
            completedAt,
            updatedAt,
          };
        }
      })
      .addCase(updatePickupStatus.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
    
    // Create pickup
    builder
      .addCase(createPickup.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createPickup.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pickups.unshift(action.payload);
        updatePickupCategories(state);
        generateCalendarEvents(state);
      })
      .addCase(createPickup.rejected, (state, action) => {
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
      location: pickup.claim.donation.pickupAddress,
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