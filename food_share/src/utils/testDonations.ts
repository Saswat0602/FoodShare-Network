/**
 * Test script for donations functionality
 * This can be used to verify that the donations service and hooks are working correctly
 */

import donationsService from '../services/donationsService';
import { DonationFilters } from '../types/donations';

export const testDonationsService = async () => {
  console.log('🧪 Testing Donations Service...');
  
  try {
    // Test 1: Fetch all donations
    console.log('📋 Test 1: Fetching all donations...');
    const allDonations = await donationsService.getDonations();
    console.log('✅ All donations fetched:', allDonations.donations.length);
    
    // Test 2: Fetch user donations
    console.log('👤 Test 2: Fetching user donations...');
    const userDonations = await donationsService.getUserDonations();
    console.log('✅ User donations fetched:', userDonations.donations.length);
    
    // Test 3: Search donations
    console.log('🔍 Test 3: Searching donations...');
    const searchResults = await donationsService.searchDonations('food');
    console.log('✅ Search results:', searchResults.donations.length);
    
    // Test 4: Get donation stats
    console.log('📊 Test 4: Fetching donation stats...');
    const stats = await donationsService.getDonationStats();
    console.log('✅ Donation stats fetched:', stats);
    
    console.log('🎉 All tests passed!');
    return true;
  } catch (error) {
    console.error('❌ Test failed:', error);
    return false;
  }
};

export const testDonationsWithFilters = async () => {
  console.log('🧪 Testing Donations with Filters...');
  
  try {
    const filters: DonationFilters = {
      category: 'FRUITS_VEGETABLES',
      status: 'available',
      page: 1,
      limit: 10
    };
    
    console.log('📋 Testing with filters:', filters);
    const filteredDonations = await donationsService.getDonations(filters);
    console.log('✅ Filtered donations fetched:', filteredDonations.donations.length);
    
    return true;
  } catch (error) {
    console.error('❌ Filter test failed:', error);
    return false;
  }
};

// Export test functions for use in development
export default {
  testDonationsService,
  testDonationsWithFilters,
};
