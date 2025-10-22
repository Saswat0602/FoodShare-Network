import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../redux/store';
import { 
  fetchUserAddresses, 
  addUserAddress, 
  updateUserAddress, 
  deleteUserAddress,
  setDefaultAddress,
  clearAddresses 
} from '../redux/slices/addressesSlice';
import { AddressData } from '../types/user';

export const useAddresses = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { addresses, defaultAddress, isLoading, error } = useSelector(
    (state: RootState) => state.addresses
  );

  // Fetch user addresses
  const fetchAddresses = useCallback(async () => {
    return dispatch(fetchUserAddresses());
  }, [dispatch]);

  // Add new address
  const addAddress = useCallback(async (addressData: AddressData) => {
    return dispatch(addUserAddress(addressData));
  }, [dispatch]);

  // Update existing address
  const updateAddress = useCallback(async (addressId: string, addressData: Partial<AddressData>) => {
    return dispatch(updateUserAddress({ addressId, addressData }));
  }, [dispatch]);

  // Delete address
  const deleteAddress = useCallback(async (addressId: string) => {
    return dispatch(deleteUserAddress(addressId));
  }, [dispatch]);

  // Set default address
  const setDefault = useCallback((addressId: string) => {
    dispatch(setDefaultAddress(addressId));
  }, [dispatch]);

  // Clear all addresses
  const clearAllAddresses = useCallback(() => {
    dispatch(clearAddresses());
  }, [dispatch]);

  return {
    addresses,
    defaultAddress,
    isLoading,
    error,
    fetchAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefault,
    clearAllAddresses,
  };
};
