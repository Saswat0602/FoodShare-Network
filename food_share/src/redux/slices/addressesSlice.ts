import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { AddressData } from '../../types/user';
import userService from '../../services/userService';

// Extended address interface with id
export interface Address extends AddressData {
  id: string;
  createdAt?: string;
  updatedAt?: string;
}

// State interface
interface AddressesState {
  addresses: Address[];
  defaultAddress: Address | null;
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: AddressesState = {
  addresses: [],
  defaultAddress: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const fetchUserAddresses = createAsyncThunk(
  'addresses/fetchUserAddresses',
  async (_, { rejectWithValue }) => {
    try {
      const addresses = await userService.getUserAddresses();
      return addresses;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch addresses');
    }
  }
);

export const addUserAddress = createAsyncThunk(
  'addresses/addUserAddress',
  async (addressData: AddressData, { rejectWithValue }) => {
    try {
      const newAddress = await userService.addAddress(addressData);
      return newAddress;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to add address');
    }
  }
);

export const updateUserAddress = createAsyncThunk(
  'addresses/updateUserAddress',
  async ({ addressId, addressData }: { addressId: string; addressData: Partial<AddressData> }, { rejectWithValue }) => {
    try {
      const updatedAddress = await userService.updateAddress(addressId, addressData);
      return { addressId, address: updatedAddress };
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update address');
    }
  }
);

export const deleteUserAddress = createAsyncThunk(
  'addresses/deleteUserAddress',
  async (addressId: string, { rejectWithValue }) => {
    try {
      await userService.deleteAddress(addressId);
      return addressId;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to delete address');
    }
  }
);

// Addresses slice
const addressesSlice = createSlice({
  name: 'addresses',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setDefaultAddress: (state, action: PayloadAction<string>) => {
      // Set all addresses to not default
      state.addresses = state.addresses.map(addr => ({
        ...addr,
        isDefault: false
      }));
      
      // Set the specified address as default
      const addressIndex = state.addresses.findIndex(addr => addr.id === action.payload);
      if (addressIndex !== -1) {
        state.addresses[addressIndex].isDefault = true;
        state.defaultAddress = state.addresses[addressIndex];
      }
    },
    clearAddresses: (state) => {
      state.addresses = [];
      state.defaultAddress = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch addresses
    builder
      .addCase(fetchUserAddresses.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserAddresses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addresses = action.payload;
        
        // Find and set default address
        const defaultAddr = action.payload.find(addr => addr.isDefault);
        state.defaultAddress = defaultAddr || (action.payload.length > 0 ? action.payload[0] : null);
        
        // Ensure only one default address
        if (defaultAddr) {
          state.addresses = state.addresses.map(addr => ({
            ...addr,
            isDefault: addr.id === defaultAddr.id
          }));
        } else if (action.payload.length > 0) {
          // If no default found, make first one default
          state.addresses[0].isDefault = true;
          state.defaultAddress = state.addresses[0];
        }
      })
      .addCase(fetchUserAddresses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Add address
    builder
      .addCase(addUserAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(addUserAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        state.addresses.push(action.payload);
        
        // If this is the first address or it's marked as default, set it as default
        if (state.addresses.length === 1 || action.payload.isDefault) {
          state.addresses = state.addresses.map(addr => ({
            ...addr,
            isDefault: addr.id === action.payload.id
          }));
          state.defaultAddress = action.payload;
        }
      })
      .addCase(addUserAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Update address
    builder
      .addCase(updateUserAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.addresses.findIndex(addr => addr.id === action.payload.addressId);
        if (index !== -1) {
          state.addresses[index] = action.payload.address;
          
          // If this address is now default, update default address
          if (action.payload.address.isDefault) {
            state.addresses = state.addresses.map(addr => ({
              ...addr,
              isDefault: addr.id === action.payload.addressId
            }));
            state.defaultAddress = action.payload.address;
          }
        }
      })
      .addCase(updateUserAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });

    // Delete address
    builder
      .addCase(deleteUserAddress.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(deleteUserAddress.fulfilled, (state, action) => {
        state.isLoading = false;
        const deletedAddressId = action.payload;
        const deletedAddress = state.addresses.find(addr => addr.id === deletedAddressId);
        
        state.addresses = state.addresses.filter(addr => addr.id !== deletedAddressId);
        
        // If we deleted the default address, set a new default
        if (deletedAddress?.isDefault && state.addresses.length > 0) {
          state.addresses[0].isDefault = true;
          state.defaultAddress = state.addresses[0];
        } else if (state.addresses.length === 0) {
          state.defaultAddress = null;
        }
      })
      .addCase(deleteUserAddress.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Export actions
export const { clearError, setDefaultAddress, clearAddresses } = addressesSlice.actions;

// Export reducer
export default addressesSlice.reducer;
