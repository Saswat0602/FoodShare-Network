#!/usr/bin/env node

/**
 * Test Script for Missing Modules: Claims, Matching, Gamification
 * Comprehensive testing with multiple validation scenarios
 * 
 * Usage: node test-missing-modules.js
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

// Configuration
const BASE_URL = 'http://localhost:5500/api/v1';
const TEST_RESULTS = {
  total: 0,
  passed: 0,
  failed: 0,
  errors: []
};

// Load test data
const matchingData = JSON.parse(fs.readFileSync(path.join(__dirname, 'test-data/matching.json'), 'utf8'));
const gamificationData = JSON.parse(fs.readFileSync(path.join(__dirname, 'test-data/gamification.json'), 'utf8'));
const claimsData = JSON.parse(fs.readFileSync(path.join(__dirname, 'test-data/claims.json'), 'utf8'));

// Utility functions
function logTest(testName, status, details = '') {
  TEST_RESULTS.total++;
  if (status === 'PASS') {
    TEST_RESULTS.passed++;
    console.log(`✅ ${testName} - PASSED`);
  } else {
    TEST_RESULTS.failed++;
    TEST_RESULTS.errors.push({ test: testName, error: details });
    console.log(`❌ ${testName} - FAILED: ${details}`);
  }
}

async function makeRequest(method, endpoint, data = null, headers = {}) {
  try {
    const config = {
      method,
      url: `${BASE_URL}${endpoint}`,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };
    
    if (data) {
      config.data = data;
    }
    
    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error) {
    return {
      success: false,
      error: error.response?.data || error.message,
      status: error.response?.status || 500
    };
  }
}

// Authentication helper
async function authenticateUser(email, password) {
  const result = await makeRequest('POST', '/auth/login', { email, password });
  return result.success ? result.data.accessToken : null;
}

// Test Claims Module
async function testClaimsModule() {
  console.log('\n📋 Testing Claims Module...');
  
  // Get tokens
  const donorToken = await authenticateUser('donor@foodshare.com', 'Donor123!');
  const recipientToken = await authenticateUser('recipient@foodshare.com', 'Recipient123!');
  
  if (!donorToken || !recipientToken) {
    logTest('Authentication for claims testing', 'FAIL', 'Could not authenticate users');
    return;
  }
  
  // Create a donation first
  const donationResult = await makeRequest('POST', '/donations', {
    title: 'Fresh Vegetables',
    description: 'Fresh organic vegetables from local farm',
    category: 'VEGETABLES',
    quantity: 5,
    unit: 'kg',
    expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    location: {
      address: '123 Main St, City, State',
      latitude: 40.7128,
      longitude: -74.0060
    },
    images: ['vegetables.jpg'],
    dietaryInfo: {
      allergens: ['none'],
      dietaryRestrictions: ['vegetarian']
    }
  }, {
    'Authorization': `Bearer ${donorToken}`
  });
  
  if (!donationResult.success) {
    logTest('Create donation for claims test', 'FAIL', donationResult.error);
    return;
  }
  
  const donationId = donationResult.data.id;
  logTest('Create donation for claims test', 'PASS');
  
  // Test 1: Create claim
  const claimData = {
    donationId: donationId,
    message: 'I would like to claim this donation for my family',
    estimatedPickupTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    contactInfo: {
      phone: '+1234567890',
      email: 'recipient@foodshare.com'
    }
  };
  
  const createClaimResult = await makeRequest('POST', '/claims', claimData, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (createClaimResult.success) {
    logTest('Create claim', 'PASS');
    const claimId = createClaimResult.data.id;
    
    // Test 2: Get claim by ID
    const getClaimResult = await makeRequest('GET', `/claims/${claimId}`, null, {
      'Authorization': `Bearer ${recipientToken}`
    });
    
    if (getClaimResult.success) {
      logTest('Get claim by ID', 'PASS');
    } else {
      logTest('Get claim by ID', 'FAIL', getClaimResult.error);
    }
    
    // Test 3: Confirm claim (donor action)
    const confirmClaimResult = await makeRequest('PUT', `/claims/${claimId}/confirm`, {
      message: 'Confirmed, please pick up at the specified time'
    }, {
      'Authorization': `Bearer ${donorToken}`
    });
    
    if (confirmClaimResult.success) {
      logTest('Confirm claim', 'PASS');
    } else {
      logTest('Confirm claim', 'FAIL', confirmClaimResult.error);
    }
    
    // Test 4: Complete claim
    const completeClaimResult = await makeRequest('PUT', `/claims/${claimId}/complete`, {}, {
      'Authorization': `Bearer ${recipientToken}`
    });
    
    if (completeClaimResult.success) {
      logTest('Complete claim', 'PASS');
    } else {
      logTest('Complete claim', 'FAIL', completeClaimResult.error);
    }
    
    // Test 5: Get claim timeline
    const timelineResult = await makeRequest('GET', `/claims/${claimId}/timeline`, null, {
      'Authorization': `Bearer ${recipientToken}`
    });
    
    if (timelineResult.success) {
      logTest('Get claim timeline', 'PASS');
    } else {
      logTest('Get claim timeline', 'FAIL', timelineResult.error);
    }
    
  } else {
    logTest('Create claim', 'FAIL', createClaimResult.error);
  }
  
  // Test 6: Get user claims
  const userClaimsResult = await makeRequest('GET', '/claims?role=claimant', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (userClaimsResult.success) {
    logTest('Get user claims', 'PASS');
  } else {
    logTest('Get user claims', 'FAIL', userClaimsResult.error);
  }
  
  // Test 7: Get claim statistics
  const statsResult = await makeRequest('GET', '/claims/stats', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (statsResult.success) {
    logTest('Get claim statistics', 'PASS');
  } else {
    logTest('Get claim statistics', 'FAIL', statsResult.error);
  }
  
  // Test 8: Search claims
  const searchResult = await makeRequest('GET', '/claims/search?status=ACTIVE', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (searchResult.success) {
    logTest('Search claims', 'PASS');
  } else {
    logTest('Search claims', 'FAIL', searchResult.error);
  }
  
  // Test 9: Cancel claim
  const cancelResult = await makeRequest('PUT', `/claims/${createClaimResult.data.id}/cancel`, {
    reason: 'No longer needed'
  }, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (cancelResult.success) {
    logTest('Cancel claim', 'PASS');
  } else {
    logTest('Cancel claim', 'FAIL', cancelResult.error);
  }
  
  // Test 10: Validation tests
  const validationTests = [
    {
      name: 'Create claim with invalid donation ID',
      data: { ...claimData, donationId: 'invalid_id' },
      expectedStatus: 400
    },
    {
      name: 'Create claim with empty message',
      data: { ...claimData, message: '' },
      expectedStatus: 400
    },
    {
      name: 'Create claim with invalid pickup time',
      data: { ...claimData, estimatedPickupTime: 'invalid_date' },
      expectedStatus: 400
    }
  ];
  
  for (const test of validationTests) {
    const result = await makeRequest('POST', '/claims', test.data, {
      'Authorization': `Bearer ${recipientToken}`
    });
    
    if (!result.success && result.status === test.expectedStatus) {
      logTest(test.name, 'PASS');
    } else {
      logTest(test.name, 'FAIL', `Expected ${test.expectedStatus}, got ${result.status}`);
    }
  }
}

// Test Matching Module
async function testMatchingModule() {
  console.log('\n🎯 Testing Matching Module...');
  
  const recipientToken = await authenticateUser('recipient@foodshare.com', 'Recipient123!');
  
  if (!recipientToken) {
    logTest('Authentication for matching testing', 'FAIL', 'Could not authenticate user');
    return;
  }
  
  // Test 1: Get smart matches
  const smartMatchesResult = await makeRequest('POST', '/matching/smart-matches', {
    preferences: matchingData.smartMatchPreferences[0]
  }, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (smartMatchesResult.success) {
    logTest('Get smart matches', 'PASS');
  } else {
    logTest('Get smart matches', 'FAIL', smartMatchesResult.error);
  }
  
  // Test 2: Get personalized recommendations
  const recommendationsResult = await makeRequest('GET', '/matching/personalized-recommendations', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (recommendationsResult.success) {
    logTest('Get personalized recommendations', 'PASS');
  } else {
    logTest('Get personalized recommendations', 'FAIL', recommendationsResult.error);
  }
  
  // Test 3: Search matches
  const searchResult = await makeRequest('GET', '/matching/search?category=VEGETABLES&maxDistance=5', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (searchResult.success) {
    logTest('Search matches', 'PASS');
  } else {
    logTest('Search matches', 'FAIL', searchResult.error);
  }
  
  // Test 4: Get matching insights
  const insightsResult = await makeRequest('GET', '/matching/insights', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (insightsResult.success) {
    logTest('Get matching insights', 'PASS');
  } else {
    logTest('Get matching insights', 'FAIL', insightsResult.error);
  }
  
  // Test 5: Get matching statistics
  const statsResult = await makeRequest('GET', '/matching/stats', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (statsResult.success) {
    logTest('Get matching statistics', 'PASS');
  } else {
    logTest('Get matching statistics', 'FAIL', statsResult.error);
  }
  
  // Test 6: Get matching history
  const historyResult = await makeRequest('GET', '/matching/history', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (historyResult.success) {
    logTest('Get matching history', 'PASS');
  } else {
    logTest('Get matching history', 'FAIL', historyResult.error);
  }
  
  // Test 7: Availability alerts
  const alertsResult = await makeRequest('GET', '/matching/availability-alerts', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (alertsResult.success) {
    logTest('Get availability alerts', 'PASS');
  } else {
    logTest('Get availability alerts', 'FAIL', alertsResult.error);
  }
  
  // Test 8: Create availability alert
  const createAlertResult = await makeRequest('POST', '/matching/availability-alerts', 
    matchingData.availabilityAlerts[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (createAlertResult.success) {
    logTest('Create availability alert', 'PASS');
    const alertId = createAlertResult.data.id;
    
    // Test 9: Update availability alert
    const updateAlertResult = await makeRequest('PUT', `/matching/availability-alerts/${alertId}`, 
      matchingData.availabilityAlerts[1], {
      'Authorization': `Bearer ${recipientToken}`
    });
    
    if (updateAlertResult.success) {
      logTest('Update availability alert', 'PASS');
    } else {
      logTest('Update availability alert', 'FAIL', updateAlertResult.error);
    }
    
    // Test 10: Delete availability alert
    const deleteAlertResult = await makeRequest('DELETE', `/matching/availability-alerts/${alertId}`, null, {
      'Authorization': `Bearer ${recipientToken}`
    });
    
    if (deleteAlertResult.success) {
      logTest('Delete availability alert', 'PASS');
    } else {
      logTest('Delete availability alert', 'FAIL', deleteAlertResult.error);
    }
  } else {
    logTest('Create availability alert', 'FAIL', createAlertResult.error);
  }
  
  // Test 11: Matching preferences
  const preferencesResult = await makeRequest('GET', '/matching/preferences', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (preferencesResult.success) {
    logTest('Get matching preferences', 'PASS');
  } else {
    logTest('Get matching preferences', 'FAIL', preferencesResult.error);
  }
  
  // Test 12: Update matching preferences
  const updatePreferencesResult = await makeRequest('PUT', '/matching/preferences', 
    matchingData.matchingPreferences[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (updatePreferencesResult.success) {
    logTest('Update matching preferences', 'PASS');
  } else {
    logTest('Update matching preferences', 'FAIL', updatePreferencesResult.error);
  }
  
  // Test 13: Reset matching preferences
  const resetPreferencesResult = await makeRequest('POST', '/matching/preferences/reset', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (resetPreferencesResult.success) {
    logTest('Reset matching preferences', 'PASS');
  } else {
    logTest('Reset matching preferences', 'FAIL', resetPreferencesResult.error);
  }
  
  // Test 14: Matching settings
  const settingsResult = await makeRequest('GET', '/matching/settings', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (settingsResult.success) {
    logTest('Get matching settings', 'PASS');
  } else {
    logTest('Get matching settings', 'FAIL', settingsResult.error);
  }
  
  // Test 15: Update matching settings
  const updateSettingsResult = await makeRequest('PUT', '/matching/settings', 
    matchingData.matchingSettings[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (updateSettingsResult.success) {
    logTest('Update matching settings', 'PASS');
  } else {
    logTest('Update matching settings', 'FAIL', updateSettingsResult.error);
  }
  
  // Test 16: Generate matching report
  const generateReportResult = await makeRequest('POST', '/matching/reports/generate', 
    matchingData.matchingReports[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (generateReportResult.success) {
    logTest('Generate matching report', 'PASS');
  } else {
    logTest('Generate matching report', 'FAIL', generateReportResult.error);
  }
  
  // Test 17: Get matching reports
  const getReportsResult = await makeRequest('GET', '/matching/reports', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (getReportsResult.success) {
    logTest('Get matching reports', 'PASS');
  } else {
    logTest('Get matching reports', 'FAIL', getReportsResult.error);
  }
  
  // Test 18: Live matches
  const liveMatchesResult = await makeRequest('GET', '/matching/live-matches', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (liveMatchesResult.success) {
    logTest('Get live matches', 'PASS');
  } else {
    logTest('Get live matches', 'FAIL', liveMatchesResult.error);
  }
  
  // Test 19: Match actions
  const likeResult = await makeRequest('POST', '/matching/like/donation123', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (likeResult.success) {
    logTest('Like match', 'PASS');
  } else {
    logTest('Like match', 'FAIL', likeResult.error);
  }
  
  const saveResult = await makeRequest('POST', '/matching/save/donation123', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (saveResult.success) {
    logTest('Save match', 'PASS');
  } else {
    logTest('Save match', 'FAIL', saveResult.error);
  }
  
  const feedbackResult = await makeRequest('POST', '/matching/feedback/donation123', 
    matchingData.matchFeedback[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (feedbackResult.success) {
    logTest('Provide match feedback', 'PASS');
  } else {
    logTest('Provide match feedback', 'FAIL', feedbackResult.error);
  }
  
  // Test 20: Get saved matches
  const savedMatchesResult = await makeRequest('GET', '/matching/saved-matches', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (savedMatchesResult.success) {
    logTest('Get saved matches', 'PASS');
  } else {
    logTest('Get saved matches', 'FAIL', savedMatchesResult.error);
  }
  
  // Test 21: Improve matching
  const improveResult = await makeRequest('POST', '/matching/improve', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (improveResult.success) {
    logTest('Improve matching algorithm', 'PASS');
  } else {
    logTest('Improve matching algorithm', 'FAIL', improveResult.error);
  }
  
  // Test 22: Get matching suggestions
  const suggestionsResult = await makeRequest('GET', '/matching/suggestions', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (suggestionsResult.success) {
    logTest('Get matching suggestions', 'PASS');
  } else {
    logTest('Get matching suggestions', 'FAIL', suggestionsResult.error);
  }
}

// Test Gamification Module
async function testGamificationModule() {
  console.log('\n🎮 Testing Gamification Module...');
  
  const recipientToken = await authenticateUser('recipient@foodshare.com', 'Recipient123!');
  
  if (!recipientToken) {
    logTest('Authentication for gamification testing', 'FAIL', 'Could not authenticate user');
    return;
  }
  
  // Test 1: Get user achievements
  const achievementsResult = await makeRequest('GET', '/gamification/achievements/recipient123', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (achievementsResult.success) {
    logTest('Get user achievements', 'PASS');
  } else {
    logTest('Get user achievements', 'FAIL', achievementsResult.error);
  }
  
  // Test 2: Unlock achievement
  const unlockResult = await makeRequest('POST', '/gamification/unlock-achievement', 
    gamificationData.unlockAchievement[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (unlockResult.success) {
    logTest('Unlock achievement', 'PASS');
  } else {
    logTest('Unlock achievement', 'FAIL', unlockResult.error);
  }
  
  // Test 3: Get achievement statistics
  const achievementStatsResult = await makeRequest('GET', '/gamification/achievements/recipient123/stats', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (achievementStatsResult.success) {
    logTest('Get achievement statistics', 'PASS');
  } else {
    logTest('Get achievement statistics', 'FAIL', achievementStatsResult.error);
  }
  
  // Test 4: Get user badges
  const badgesResult = await makeRequest('GET', '/gamification/badges/recipient123', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (badgesResult.success) {
    logTest('Get user badges', 'PASS');
  } else {
    logTest('Get user badges', 'FAIL', badgesResult.error);
  }
  
  // Test 5: Award badge
  const awardBadgeResult = await makeRequest('POST', '/gamification/award-badge', 
    gamificationData.awardBadge[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (awardBadgeResult.success) {
    logTest('Award badge', 'PASS');
  } else {
    logTest('Award badge', 'FAIL', awardBadgeResult.error);
  }
  
  // Test 6: Get badge statistics
  const badgeStatsResult = await makeRequest('GET', '/gamification/badges/recipient123/stats', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (badgeStatsResult.success) {
    logTest('Get badge statistics', 'PASS');
  } else {
    logTest('Get badge statistics', 'FAIL', badgeStatsResult.error);
  }
  
  // Test 7: Get user streaks
  const streaksResult = await makeRequest('GET', '/gamification/streaks/recipient123', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (streaksResult.success) {
    logTest('Get user streaks', 'PASS');
  } else {
    logTest('Get user streaks', 'FAIL', streaksResult.error);
  }
  
  // Test 8: Update streak
  const updateStreakResult = await makeRequest('POST', '/gamification/streaks/update', 
    gamificationData.updateStreak[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (updateStreakResult.success) {
    logTest('Update streak', 'PASS');
  } else {
    logTest('Update streak', 'FAIL', updateStreakResult.error);
  }
  
  // Test 9: Increment streak
  const incrementStreakResult = await makeRequest('POST', '/gamification/streaks/increment/donation', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (incrementStreakResult.success) {
    logTest('Increment streak', 'PASS');
  } else {
    logTest('Increment streak', 'FAIL', incrementStreakResult.error);
  }
  
  // Test 10: Get user points
  const pointsResult = await makeRequest('GET', '/gamification/points/recipient123', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (pointsResult.success) {
    logTest('Get user points', 'PASS');
  } else {
    logTest('Get user points', 'FAIL', pointsResult.error);
  }
  
  // Test 11: Update points
  const updatePointsResult = await makeRequest('POST', '/gamification/points/update', 
    gamificationData.updatePoints[0], {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (updatePointsResult.success) {
    logTest('Update points', 'PASS');
  } else {
    logTest('Update points', 'FAIL', updatePointsResult.error);
  }
  
  // Test 12: Add points
  const addPointsResult = await makeRequest('POST', '/gamification/points/add', {
    points: 50,
    reason: 'Helped community'
  }, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (addPointsResult.success) {
    logTest('Add points', 'PASS');
  } else {
    logTest('Add points', 'FAIL', addPointsResult.error);
  }
  
  // Test 13: Get leaderboard
  const leaderboardResult = await makeRequest('GET', '/gamification/leaderboard?limit=10', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (leaderboardResult.success) {
    logTest('Get leaderboard', 'PASS');
  } else {
    logTest('Get leaderboard', 'FAIL', leaderboardResult.error);
  }
  
  // Test 14: Get available challenges
  const challengesResult = await makeRequest('GET', '/gamification/challenges', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (challengesResult.success) {
    logTest('Get available challenges', 'PASS');
  } else {
    logTest('Get available challenges', 'FAIL', challengesResult.error);
  }
  
  // Test 15: Get user rewards
  const rewardsResult = await makeRequest('GET', '/gamification/rewards/recipient123', null, {
    'Authorization': `Bearer ${recipientToken}`
  });
  
  if (rewardsResult.success) {
    logTest('Get user rewards', 'PASS');
  } else {
    logTest('Get user rewards', 'FAIL', rewardsResult.error);
  }
  
  // Test 16-21: My-* endpoints (current user)
  const myEndpoints = [
    { endpoint: '/gamification/my-achievements', name: 'Get my achievements' },
    { endpoint: '/gamification/my-badges', name: 'Get my badges' },
    { endpoint: '/gamification/my-streaks', name: 'Get my streaks' },
    { endpoint: '/gamification/my-points', name: 'Get my points' },
    { endpoint: '/gamification/my-rewards', name: 'Get my rewards' },
    { endpoint: '/gamification/my-challenges', name: 'Get my challenges' }
  ];
  
  for (const endpoint of myEndpoints) {
    const result = await makeRequest('GET', endpoint.endpoint, null, {
      'Authorization': `Bearer ${recipientToken}`
    });
    
    if (result.success) {
      logTest(endpoint.name, 'PASS');
    } else {
      logTest(endpoint.name, 'FAIL', result.error);
    }
  }
}

// Main test execution
async function runMissingModuleTests() {
  console.log('🚀 Testing Missing Modules: Claims, Matching, Gamification');
  console.log('========================================================');
  
  try {
    await testClaimsModule();
    await testMatchingModule();
    await testGamificationModule();
    
    // Print final results
    console.log('\n📊 Test Results Summary');
    console.log('======================');
    console.log(`Total Tests: ${TEST_RESULTS.total}`);
    console.log(`Passed: ${TEST_RESULTS.passed}`);
    console.log(`Failed: ${TEST_RESULTS.failed}`);
    console.log(`Success Rate: ${((TEST_RESULTS.passed / TEST_RESULTS.total) * 100).toFixed(2)}%`);
    
    if (TEST_RESULTS.errors.length > 0) {
      console.log('\n❌ Failed Tests:');
      TEST_RESULTS.errors.forEach(error => {
        console.log(`  - ${error.test}: ${error.error}`);
      });
    }
    
    // Save results to file
    const resultsFile = path.join(__dirname, 'missing-modules-test-results.json');
    fs.writeFileSync(resultsFile, JSON.stringify(TEST_RESULTS, null, 2));
    console.log(`\n📄 Detailed results saved to: ${resultsFile}`);
    
  } catch (error) {
    console.error('❌ Test execution failed:', error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runMissingModuleTests();
}

module.exports = { runMissingModuleTests, testClaimsModule, testMatchingModule, testGamificationModule };
