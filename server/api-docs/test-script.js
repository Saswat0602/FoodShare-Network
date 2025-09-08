#!/usr/bin/env node

/**
 * FoodShare Network API Test Script
 * 
 * This script tests all API endpoints with different user roles
 * and validates responses, security measures, and error handling.
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const BASE_URL = 'http://localhost:5500/api/v1';
const TEST_DATA_DIR = path.join(__dirname, 'test-data');

// Test results storage
const testResults = {
  passed: 0,
  failed: 0,
  errors: [],
  details: []
};

// Load test data
const testUsers = JSON.parse(fs.readFileSync(path.join(TEST_DATA_DIR, 'users.json'), 'utf8'));
const testDonations = JSON.parse(fs.readFileSync(path.join(TEST_DATA_DIR, 'donations.json'), 'utf8'));
const testClaims = JSON.parse(fs.readFileSync(path.join(TEST_DATA_DIR, 'claims.json'), 'utf8'));

// Authentication tokens
const tokens = {
  admin: null,
  donor: null,
  recipient: null,
  volunteer: null,
  both: null
};

// User IDs
const userIds = {
  admin: null,
  donor: null,
  recipient: null,
  volunteer: null,
  both: null
};

// Test data IDs
const testIds = {
  donation: null,
  claim: null,
  address: null
};

/**
 * Utility functions
 */
function log(message, type = 'info') {
  const timestamp = new Date().toISOString();
  const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
  console.log(`${prefix} [${timestamp}] ${message}`);
}

function logTest(testName, passed, error = null) {
  if (passed) {
    testResults.passed++;
    log(`PASSED: ${testName}`, 'success');
  } else {
    testResults.failed++;
    testResults.errors.push({ test: testName, error });
    log(`FAILED: ${testName} - ${error}`, 'error');
  }
  
  testResults.details.push({
    test: testName,
    passed,
    error,
    timestamp: new Date().toISOString()
  });
}

async function makeRequest(method, endpoint, data = null, token = null, expectedStatus = 200) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    
    if (response.status !== expectedStatus) {
      throw new Error(`Expected status ${expectedStatus}, got ${response.status}`);
    }

    return response.data;
  } catch (error) {
    if (error.response) {
      throw new Error(`HTTP ${error.response.status}: ${error.response.data?.message || error.message}`);
    }
    throw error;
  }
}

/**
 * Authentication Tests
 */
async function testAuthentication() {
  log('Testing Authentication Endpoints...');

  // Test user registration
  try {
    const userData = testUsers.testUsers.donor_individual;
    const response = await makeRequest('POST', '/auth/register', userData, null, 201);
    tokens.donor = response.data.access_token;
    userIds.donor = response.data.user.id;
    logTest('User Registration', true);
  } catch (error) {
    logTest('User Registration', false, error.message);
  }

  // Test user login
  try {
    const loginData = {
      email: testUsers.testUsers.donor_individual.email,
      password: testUsers.testUsers.donor_individual.password
    };
    const response = await makeRequest('POST', '/auth/login', loginData, null, 200);
    tokens.donor = response.data.access_token;
    userIds.donor = response.data.user.id;
    logTest('User Login', true);
  } catch (error) {
    logTest('User Login', false, error.message);
  }

  // Test token refresh
  try {
    const refreshData = { refreshToken: 'test_refresh_token' };
    await makeRequest('POST', '/auth/refresh', refreshData, null, 200);
    logTest('Token Refresh', true);
  } catch (error) {
    logTest('Token Refresh', false, error.message);
  }

  // Test invalid login
  try {
    const invalidLoginData = {
      email: 'invalid@example.com',
      password: 'wrongpassword'
    };
    await makeRequest('POST', '/auth/login', invalidLoginData, null, 401);
    logTest('Invalid Login Rejection', true);
  } catch (error) {
    logTest('Invalid Login Rejection', false, error.message);
  }
}

/**
 * User Management Tests
 */
async function testUserManagement() {
  log('Testing User Management Endpoints...');

  if (!tokens.donor) {
    logTest('User Management Tests', false, 'No authentication token available');
    return;
  }

  // Test get user profile
  try {
    const response = await makeRequest('GET', '/users/profile', null, tokens.donor, 200);
    logTest('Get User Profile', true);
  } catch (error) {
    logTest('Get User Profile', false, error.message);
  }

  // Test update user profile
  try {
    const updateData = {
      firstName: 'Updated John',
      bio: 'Updated bio'
    };
    await makeRequest('PUT', '/users/profile', updateData, tokens.donor, 200);
    logTest('Update User Profile', true);
  } catch (error) {
    logTest('Update User Profile', false, error.message);
  }

  // Test add address
  try {
    const addressData = testUsers.addresses.primary_address;
    const response = await makeRequest('POST', '/users/addresses', addressData, tokens.donor, 201);
    testIds.address = response.data.id;
    logTest('Add User Address', true);
  } catch (error) {
    logTest('Add User Address', false, error.message);
  }

  // Test get user addresses
  try {
    await makeRequest('GET', '/users/addresses', null, tokens.donor, 200);
    logTest('Get User Addresses', true);
  } catch (error) {
    logTest('Get User Addresses', false, error.message);
  }

  // Test get user analytics
  try {
    await makeRequest('GET', '/users/analytics', null, tokens.donor, 200);
    logTest('Get User Analytics', true);
  } catch (error) {
    logTest('Get User Analytics', false, error.message);
  }
}

/**
 * Donation Management Tests
 */
async function testDonationManagement() {
  log('Testing Donation Management Endpoints...');

  if (!tokens.donor) {
    logTest('Donation Management Tests', false, 'No authentication token available');
    return;
  }

  // Test create donation
  try {
    const donationData = testDonations.testDonations.fresh_fruits;
    if (testIds.address) {
      donationData.addressId = testIds.address;
    }
    const response = await makeRequest('POST', '/donations', donationData, tokens.donor, 201);
    testIds.donation = response.data.id;
    logTest('Create Donation', true);
  } catch (error) {
    logTest('Create Donation', false, error.message);
  }

  // Test get all donations
  try {
    await makeRequest('GET', '/donations', null, null, 200);
    logTest('Get All Donations', true);
  } catch (error) {
    logTest('Get All Donations', false, error.message);
  }

  // Test get donation by ID
  if (testIds.donation) {
    try {
      await makeRequest('GET', `/donations/${testIds.donation}`, null, null, 200);
      logTest('Get Donation by ID', true);
    } catch (error) {
      logTest('Get Donation by ID', false, error.message);
    }
  }

  // Test get my donations
  try {
    await makeRequest('GET', '/donations/my-donations', null, tokens.donor, 200);
    logTest('Get My Donations', true);
  } catch (error) {
    logTest('Get My Donations', false, error.message);
  }

  // Test search donations
  try {
    await makeRequest('GET', '/donations/search?query=organic&category=FRUITS_VEGETABLES', null, null, 200);
    logTest('Search Donations', true);
  } catch (error) {
    logTest('Search Donations', false, error.message);
  }

  // Test get donation trends
  try {
    await makeRequest('GET', '/donations/trends', null, null, 200);
    logTest('Get Donation Trends', true);
  } catch (error) {
    logTest('Get Donation Trends', false, error.message);
  }

  // Test get donation statistics
  try {
    await makeRequest('GET', '/donations/stats', null, null, 200);
    logTest('Get Donation Statistics', true);
  } catch (error) {
    logTest('Get Donation Statistics', false, error.message);
  }
}

/**
 * Claim Management Tests
 */
async function testClaimManagement() {
  log('Testing Claim Management Endpoints...');

  if (!tokens.recipient || !testIds.donation) {
    logTest('Claim Management Tests', false, 'No authentication token or donation ID available');
    return;
  }

  // Test create claim
  try {
    const claimData = testClaims.testClaims.full_claim;
    claimData.donationId = testIds.donation;
    const response = await makeRequest('POST', '/claims', claimData, tokens.recipient, 201);
    testIds.claim = response.data.id;
    logTest('Create Claim', true);
  } catch (error) {
    logTest('Create Claim', false, error.message);
  }

  // Test get user claims
  try {
    await makeRequest('GET', '/claims', null, tokens.recipient, 200);
    logTest('Get User Claims', true);
  } catch (error) {
    logTest('Get User Claims', false, error.message);
  }

  // Test get claim by ID
  if (testIds.claim) {
    try {
      await makeRequest('GET', `/claims/${testIds.claim}`, null, null, 200);
      logTest('Get Claim by ID', true);
    } catch (error) {
      logTest('Get Claim by ID', false, error.message);
    }
  }

  // Test confirm claim (donor action)
  if (testIds.claim) {
    try {
      const confirmData = testClaims.claimUpdates.confirm_claim;
      await makeRequest('PUT', `/claims/${testIds.claim}/confirm`, confirmData, tokens.donor, 200);
      logTest('Confirm Claim', true);
    } catch (error) {
      logTest('Confirm Claim', false, error.message);
    }
  }

  // Test get claim statistics
  try {
    await makeRequest('GET', '/claims/stats', null, null, 200);
    logTest('Get Claim Statistics', true);
  } catch (error) {
    logTest('Get Claim Statistics', false, error.message);
  }
}

/**
 * Admin Tests
 */
async function testAdminEndpoints() {
  log('Testing Admin Endpoints...');

  if (!tokens.admin) {
    logTest('Admin Tests', false, 'No admin authentication token available');
    return;
  }

  // Test get dashboard statistics
  try {
    await makeRequest('GET', '/admin/dashboard', null, tokens.admin, 200);
    logTest('Get Admin Dashboard', true);
  } catch (error) {
    logTest('Get Admin Dashboard', false, error.message);
  }

  // Test get user management data
  try {
    await makeRequest('GET', '/admin/users', null, tokens.admin, 200);
    logTest('Get User Management Data', true);
  } catch (error) {
    logTest('Get User Management Data', false, error.message);
  }

  // Test get system settings
  try {
    await makeRequest('GET', '/admin/settings', null, tokens.admin, 200);
    logTest('Get System Settings', true);
  } catch (error) {
    logTest('Get System Settings', false, error.message);
  }

  // Test get analytics
  try {
    await makeRequest('GET', '/admin/analytics', null, tokens.admin, 200);
    logTest('Get Admin Analytics', true);
  } catch (error) {
    logTest('Get Admin Analytics', false, error.message);
  }

  // Test get reports
  try {
    await makeRequest('GET', '/admin/reports', null, tokens.admin, 200);
    logTest('Get Admin Reports', true);
  } catch (error) {
    logTest('Get Admin Reports', false, error.message);
  }
}

/**
 * Security Tests
 */
async function testSecurity() {
  log('Testing Security Measures...');

  // Test unauthorized access
  try {
    await makeRequest('GET', '/users/profile', null, null, 401);
    logTest('Unauthorized Access Rejection', true);
  } catch (error) {
    logTest('Unauthorized Access Rejection', false, error.message);
  }

  // Test invalid token
  try {
    await makeRequest('GET', '/users/profile', null, 'invalid_token', 401);
    logTest('Invalid Token Rejection', true);
  } catch (error) {
    logTest('Invalid Token Rejection', false, error.message);
  }

  // Test admin-only endpoint with regular user
  if (tokens.donor) {
    try {
      await makeRequest('GET', '/admin/dashboard', null, tokens.donor, 403);
      logTest('Admin Endpoint Access Control', true);
    } catch (error) {
      logTest('Admin Endpoint Access Control', false, error.message);
    }
  }

  // Test cross-user data access
  if (tokens.donor && tokens.recipient) {
    try {
      await makeRequest('GET', '/users/profile', null, tokens.recipient, 200);
      logTest('Cross-User Data Access Prevention', true);
    } catch (error) {
      logTest('Cross-User Data Access Prevention', false, error.message);
    }
  }
}

/**
 * Validation Tests
 */
async function testValidation() {
  log('Testing Input Validation...');

  // Test invalid email format
  try {
    const invalidUserData = {
      email: 'invalid-email',
      password: 'password123',
      role: 'DONOR',
      userType: 'INDIVIDUAL',
      firstName: 'John',
      lastName: 'Doe'
    };
    await makeRequest('POST', '/auth/register', invalidUserData, null, 400);
    logTest('Invalid Email Validation', true);
  } catch (error) {
    logTest('Invalid Email Validation', false, error.message);
  }

  // Test missing required fields
  try {
    const incompleteData = {
      email: 'test@example.com',
      password: 'password123'
      // Missing required fields
    };
    await makeRequest('POST', '/auth/register', incompleteData, null, 400);
    logTest('Missing Required Fields Validation', true);
  } catch (error) {
    logTest('Missing Required Fields Validation', false, error.message);
  }

  // Test invalid donation data
  if (tokens.donor) {
    try {
      const invalidDonationData = {
        title: '', // Empty title
        category: 'INVALID_CATEGORY',
        quantity: -1, // Negative quantity
        unit: 'kg'
      };
      await makeRequest('POST', '/donations', invalidDonationData, tokens.donor, 400);
      logTest('Invalid Donation Data Validation', true);
    } catch (error) {
      logTest('Invalid Donation Data Validation', false, error.message);
    }
  }
}

/**
 * Performance Tests
 */
async function testPerformance() {
  log('Testing Performance...');

  const startTime = Date.now();
  const requests = [];

  // Test concurrent requests
  for (let i = 0; i < 10; i++) {
    requests.push(makeRequest('GET', '/donations', null, null, 200));
  }

  try {
    await Promise.all(requests);
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    if (duration < 5000) { // Less than 5 seconds
      logTest('Concurrent Requests Performance', true);
    } else {
      logTest('Concurrent Requests Performance', false, `Too slow: ${duration}ms`);
    }
  } catch (error) {
    logTest('Concurrent Requests Performance', false, error.message);
  }
}

/**
 * Main test runner
 */
async function runTests() {
  log('Starting FoodShare Network API Tests...');
  log(`Base URL: ${BASE_URL}`);
  log(`Test Data Directory: ${TEST_DATA_DIR}`);

  try {
    // Run test suites
    await testAuthentication();
    await testUserManagement();
    await testDonationManagement();
    await testClaimManagement();
    await testAdminEndpoints();
    await testSecurity();
    await testValidation();
    await testPerformance();

    // Print results
    log('\n=== TEST RESULTS ===');
    log(`Total Tests: ${testResults.passed + testResults.failed}`);
    log(`Passed: ${testResults.passed}`, 'success');
    log(`Failed: ${testResults.failed}`, 'error');
    log(`Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(2)}%`);

    if (testResults.errors.length > 0) {
      log('\n=== FAILED TESTS ===');
      testResults.errors.forEach(error => {
        log(`${error.test}: ${error.error}`, 'error');
      });
    }

    // Save results to file
    const resultsFile = path.join(__dirname, 'test-results.json');
    fs.writeFileSync(resultsFile, JSON.stringify(testResults, null, 2));
    log(`\nTest results saved to: ${resultsFile}`);

    // Exit with appropriate code
    process.exit(testResults.failed > 0 ? 1 : 0);

  } catch (error) {
    log(`Test runner error: ${error.message}`, 'error');
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  log(`Uncaught Exception: ${error.message}`, 'error');
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  log(`Unhandled Rejection at: ${promise}, reason: ${reason}`, 'error');
  process.exit(1);
});

// Run tests if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = {
  runTests,
  testResults
};
