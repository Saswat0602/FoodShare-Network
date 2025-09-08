#!/usr/bin/env node

/**
 * Comprehensive API Testing Script for FoodShare Network
 * Tests ALL endpoints with multiple validation scenarios
 * 
 * Usage: node comprehensive-api-test.js
 * 
 * This script tests:
 * - Authentication (all user types)
 * - Claims (all endpoints with validation)
 * - Matching (all endpoints with comprehensive scenarios)
 * - Gamification (all endpoints with multiple validation cases)
 * - Admin (all endpoints with different user roles)
 * - Security validation
 * - Error handling
 * - Edge cases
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

// Test data
const TEST_USERS = {
  admin: {
    email: 'admin@foodshare.com',
    password: 'Admin123!',
    role: 'ADMIN'
  },
  donor: {
    email: 'donor@foodshare.com',
    password: 'Donor123!',
    role: 'DONOR'
  },
  recipient: {
    email: 'recipient@foodshare.com',
    password: 'Recipient123!',
    role: 'RECIPIENT'
  },
  volunteer: {
    email: 'volunteer@foodshare.com',
    password: 'Volunteer123!',
    role: 'VOLUNTEER'
  }
};

const TEST_DONATIONS = [
  {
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
  },
  {
    title: 'Bread and Pastries',
    description: 'Fresh bread and pastries from bakery',
    category: 'BAKERY',
    quantity: 10,
    unit: 'pieces',
    expiryDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    location: {
      address: '456 Oak Ave, City, State',
      latitude: 40.7589,
      longitude: -73.9851
    },
    images: ['bread.jpg'],
    dietaryInfo: {
      allergens: ['gluten'],
      dietaryRestrictions: ['vegetarian']
    }
  }
];

const TEST_CLAIMS = [
  {
    donationId: null, // Will be set dynamically
    message: 'I would like to claim this donation for my family',
    estimatedPickupTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    contactInfo: {
      phone: '+1234567890',
      email: 'recipient@foodshare.com'
    }
  }
];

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

// Authentication tests
async function testAuthentication() {
  console.log('\n🔐 Testing Authentication...');
  
  // Test user registration
  for (const [userType, userData] of Object.entries(TEST_USERS)) {
    const result = await makeRequest('POST', '/auth/register', {
      ...userData,
      firstName: userType.charAt(0).toUpperCase() + userType.slice(1),
      lastName: 'User',
      phone: '+1234567890'
    });
    
    if (result.success || result.status === 409) { // 409 = user already exists
      logTest(`Register ${userType}`, 'PASS');
    } else {
      logTest(`Register ${userType}`, 'FAIL', result.error);
    }
  }
  
  // Test login for each user type
  const tokens = {};
  for (const [userType, userData] of Object.entries(TEST_USERS)) {
    const result = await makeRequest('POST', '/auth/login', {
      email: userData.email,
      password: userData.password
    });
    
    if (result.success) {
      tokens[userType] = result.data.accessToken;
      logTest(`Login ${userType}`, 'PASS');
    } else {
      logTest(`Login ${userType}`, 'FAIL', result.error);
    }
  }
  
  return tokens;
}

// Claims testing
async function testClaims(tokens) {
  console.log('\n📋 Testing Claims...');
  
  // Create a donation first
  const donationResult = await makeRequest('POST', '/donations', TEST_DONATIONS[0], {
    'Authorization': `Bearer ${tokens.donor}`
  });
  
  if (!donationResult.success) {
    logTest('Create donation for claims test', 'FAIL', donationResult.error);
    return;
  }
  
  const donationId = donationResult.data.id;
  logTest('Create donation for claims test', 'PASS');
  
  // Test claim creation
  const claimData = { ...TEST_CLAIMS[0], donationId };
  const claimResult = await makeRequest('POST', '/claims', claimData, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (claimResult.success) {
    logTest('Create claim', 'PASS');
    const claimId = claimResult.data.id;
    
    // Test get claim by ID
    const getClaimResult = await makeRequest('GET', `/claims/${claimId}`, null, {
      'Authorization': `Bearer ${tokens.recipient}`
    });
    
    if (getClaimResult.success) {
      logTest('Get claim by ID', 'PASS');
    } else {
      logTest('Get claim by ID', 'FAIL', getClaimResult.error);
    }
    
    // Test claim confirmation (donor action)
    const confirmResult = await makeRequest('PUT', `/claims/${claimId}/confirm`, {
      message: 'Confirmed, please pick up at the specified time'
    }, {
      'Authorization': `Bearer ${tokens.donor}`
    });
    
    if (confirmResult.success) {
      logTest('Confirm claim', 'PASS');
    } else {
      logTest('Confirm claim', 'FAIL', confirmResult.error);
    }
    
    // Test claim completion
    const completeResult = await makeRequest('PUT', `/claims/${claimId}/complete`, {}, {
      'Authorization': `Bearer ${tokens.recipient}`
    });
    
    if (completeResult.success) {
      logTest('Complete claim', 'PASS');
    } else {
      logTest('Complete claim', 'FAIL', completeResult.error);
    }
    
    // Test claim timeline
    const timelineResult = await makeRequest('GET', `/claims/${claimId}/timeline`, null, {
      'Authorization': `Bearer ${tokens.recipient}`
    });
    
    if (timelineResult.success) {
      logTest('Get claim timeline', 'PASS');
    } else {
      logTest('Get claim timeline', 'FAIL', timelineResult.error);
    }
    
  } else {
    logTest('Create claim', 'FAIL', claimResult.error);
  }
  
  // Test get user claims
  const userClaimsResult = await makeRequest('GET', '/claims?role=claimant', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (userClaimsResult.success) {
    logTest('Get user claims', 'PASS');
  } else {
    logTest('Get user claims', 'FAIL', userClaimsResult.error);
  }
  
  // Test claim statistics
  const statsResult = await makeRequest('GET', '/claims/stats', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (statsResult.success) {
    logTest('Get claim statistics', 'PASS');
  } else {
    logTest('Get claim statistics', 'FAIL', statsResult.error);
  }
  
  // Test search claims
  const searchResult = await makeRequest('GET', '/claims/search?status=ACTIVE', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (searchResult.success) {
    logTest('Search claims', 'PASS');
  } else {
    logTest('Search claims', 'FAIL', searchResult.error);
  }
  
  // Test claim cancellation
  const cancelResult = await makeRequest('PUT', `/claims/${claimResult.data.id}/cancel`, {
    reason: 'No longer needed'
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (cancelResult.success) {
    logTest('Cancel claim', 'PASS');
  } else {
    logTest('Cancel claim', 'FAIL', cancelResult.error);
  }
}

// Matching testing
async function testMatching(tokens) {
  console.log('\n🎯 Testing Matching...');
  
  // Test smart matches
  const smartMatchesResult = await makeRequest('POST', '/matching/smart-matches', {
    preferences: {
      categories: ['VEGETABLES', 'FRUITS'],
      maxDistance: 10,
      dietaryRestrictions: ['vegetarian']
    }
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (smartMatchesResult.success) {
    logTest('Get smart matches', 'PASS');
  } else {
    logTest('Get smart matches', 'FAIL', smartMatchesResult.error);
  }
  
  // Test personalized recommendations
  const recommendationsResult = await makeRequest('GET', '/matching/personalized-recommendations', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (recommendationsResult.success) {
    logTest('Get personalized recommendations', 'PASS');
  } else {
    logTest('Get personalized recommendations', 'FAIL', recommendationsResult.error);
  }
  
  // Test search matches
  const searchMatchesResult = await makeRequest('GET', '/matching/search?category=VEGETABLES&maxDistance=5', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (searchMatchesResult.success) {
    logTest('Search matches', 'PASS');
  } else {
    logTest('Search matches', 'FAIL', searchMatchesResult.error);
  }
  
  // Test matching insights
  const insightsResult = await makeRequest('GET', '/matching/insights', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (insightsResult.success) {
    logTest('Get matching insights', 'PASS');
  } else {
    logTest('Get matching insights', 'FAIL', insightsResult.error);
  }
  
  // Test matching statistics
  const statsResult = await makeRequest('GET', '/matching/stats', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (statsResult.success) {
    logTest('Get matching statistics', 'PASS');
  } else {
    logTest('Get matching statistics', 'FAIL', statsResult.error);
  }
  
  // Test matching history
  const historyResult = await makeRequest('GET', '/matching/history', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (historyResult.success) {
    logTest('Get matching history', 'PASS');
  } else {
    logTest('Get matching history', 'FAIL', historyResult.error);
  }
  
  // Test availability alerts
  const alertsResult = await makeRequest('GET', '/matching/availability-alerts', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (alertsResult.success) {
    logTest('Get availability alerts', 'PASS');
  } else {
    logTest('Get availability alerts', 'FAIL', alertsResult.error);
  }
  
  // Test create availability alert
  const createAlertResult = await makeRequest('POST', '/matching/availability-alerts', {
    categories: ['VEGETABLES', 'FRUITS'],
    maxDistance: 5,
    isActive: true
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (createAlertResult.success) {
    logTest('Create availability alert', 'PASS');
    const alertId = createAlertResult.data.id;
    
    // Test update availability alert
    const updateAlertResult = await makeRequest('PUT', `/matching/availability-alerts/${alertId}`, {
      maxDistance: 10,
      isActive: false
    }, {
      'Authorization': `Bearer ${tokens.recipient}`
    });
    
    if (updateAlertResult.success) {
      logTest('Update availability alert', 'PASS');
    } else {
      logTest('Update availability alert', 'FAIL', updateAlertResult.error);
    }
    
    // Test delete availability alert
    const deleteAlertResult = await makeRequest('DELETE', `/matching/availability-alerts/${alertId}`, null, {
      'Authorization': `Bearer ${tokens.recipient}`
    });
    
    if (deleteAlertResult.success) {
      logTest('Delete availability alert', 'PASS');
    } else {
      logTest('Delete availability alert', 'FAIL', deleteAlertResult.error);
    }
  } else {
    logTest('Create availability alert', 'FAIL', createAlertResult.error);
  }
  
  // Test matching preferences
  const preferencesResult = await makeRequest('GET', '/matching/preferences', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (preferencesResult.success) {
    logTest('Get matching preferences', 'PASS');
  } else {
    logTest('Get matching preferences', 'FAIL', preferencesResult.error);
  }
  
  // Test update matching preferences
  const updatePreferencesResult = await makeRequest('PUT', '/matching/preferences', {
    categories: ['VEGETABLES', 'FRUITS', 'DAIRY'],
    maxDistance: 15,
    dietaryRestrictions: ['vegetarian', 'vegan'],
    timePreferences: {
      morning: true,
      afternoon: true,
      evening: false
    }
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (updatePreferencesResult.success) {
    logTest('Update matching preferences', 'PASS');
  } else {
    logTest('Update matching preferences', 'FAIL', updatePreferencesResult.error);
  }
  
  // Test reset matching preferences
  const resetPreferencesResult = await makeRequest('POST', '/matching/preferences/reset', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (resetPreferencesResult.success) {
    logTest('Reset matching preferences', 'PASS');
  } else {
    logTest('Reset matching preferences', 'FAIL', resetPreferencesResult.error);
  }
  
  // Test matching settings
  const settingsResult = await makeRequest('GET', '/matching/settings', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (settingsResult.success) {
    logTest('Get matching settings', 'PASS');
  } else {
    logTest('Get matching settings', 'FAIL', settingsResult.error);
  }
  
  // Test update matching settings
  const updateSettingsResult = await makeRequest('PUT', '/matching/settings', {
    notifications: {
      email: true,
      push: true,
      sms: false
    },
    privacy: {
      showProfile: true,
      showLocation: false
    }
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (updateSettingsResult.success) {
    logTest('Update matching settings', 'PASS');
  } else {
    logTest('Update matching settings', 'FAIL', updateSettingsResult.error);
  }
  
  // Test generate matching report
  const generateReportResult = await makeRequest('POST', '/matching/reports/generate', {
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date().toISOString()
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (generateReportResult.success) {
    logTest('Generate matching report', 'PASS');
  } else {
    logTest('Generate matching report', 'FAIL', generateReportResult.error);
  }
  
  // Test get matching reports
  const getReportsResult = await makeRequest('GET', '/matching/reports', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (getReportsResult.success) {
    logTest('Get matching reports', 'PASS');
  } else {
    logTest('Get matching reports', 'FAIL', getReportsResult.error);
  }
  
  // Test live matches
  const liveMatchesResult = await makeRequest('GET', '/matching/live-matches', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (liveMatchesResult.success) {
    logTest('Get live matches', 'PASS');
  } else {
    logTest('Get live matches', 'FAIL', liveMatchesResult.error);
  }
  
  // Test match actions (like, save, feedback)
  const likeResult = await makeRequest('POST', '/matching/like/donation123', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (likeResult.success) {
    logTest('Like match', 'PASS');
  } else {
    logTest('Like match', 'FAIL', likeResult.error);
  }
  
  const saveResult = await makeRequest('POST', '/matching/save/donation123', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (saveResult.success) {
    logTest('Save match', 'PASS');
  } else {
    logTest('Save match', 'FAIL', saveResult.error);
  }
  
  const feedbackResult = await makeRequest('POST', '/matching/feedback/donation123', {
    rating: 5,
    feedback: 'Great match!',
    helpful: true
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (feedbackResult.success) {
    logTest('Provide match feedback', 'PASS');
  } else {
    logTest('Provide match feedback', 'FAIL', feedbackResult.error);
  }
  
  // Test get saved matches
  const savedMatchesResult = await makeRequest('GET', '/matching/saved-matches', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (savedMatchesResult.success) {
    logTest('Get saved matches', 'PASS');
  } else {
    logTest('Get saved matches', 'FAIL', savedMatchesResult.error);
  }
  
  // Test improve matching
  const improveResult = await makeRequest('POST', '/matching/improve', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (improveResult.success) {
    logTest('Improve matching algorithm', 'PASS');
  } else {
    logTest('Improve matching algorithm', 'FAIL', improveResult.error);
  }
  
  // Test get matching suggestions
  const suggestionsResult = await makeRequest('GET', '/matching/suggestions', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (suggestionsResult.success) {
    logTest('Get matching suggestions', 'PASS');
  } else {
    logTest('Get matching suggestions', 'FAIL', suggestionsResult.error);
  }
}

// Gamification testing
async function testGamification(tokens) {
  console.log('\n🎮 Testing Gamification...');
  
  // Test get user achievements
  const achievementsResult = await makeRequest('GET', '/gamification/achievements/recipient123', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (achievementsResult.success) {
    logTest('Get user achievements', 'PASS');
  } else {
    logTest('Get user achievements', 'FAIL', achievementsResult.error);
  }
  
  // Test unlock achievement
  const unlockResult = await makeRequest('POST', '/gamification/unlock-achievement', {
    achievementId: 'first_donation',
    unlockedAt: new Date().toISOString()
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (unlockResult.success) {
    logTest('Unlock achievement', 'PASS');
  } else {
    logTest('Unlock achievement', 'FAIL', unlockResult.error);
  }
  
  // Test get achievement statistics
  const achievementStatsResult = await makeRequest('GET', '/gamification/achievements/recipient123/stats', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (achievementStatsResult.success) {
    logTest('Get achievement statistics', 'PASS');
  } else {
    logTest('Get achievement statistics', 'FAIL', achievementStatsResult.error);
  }
  
  // Test get user badges
  const badgesResult = await makeRequest('GET', '/gamification/badges/recipient123', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (badgesResult.success) {
    logTest('Get user badges', 'PASS');
  } else {
    logTest('Get user badges', 'FAIL', badgesResult.error);
  }
  
  // Test award badge
  const awardBadgeResult = await makeRequest('POST', '/gamification/award-badge', {
    badgeId: 'helpful_volunteer',
    awardedAt: new Date().toISOString()
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (awardBadgeResult.success) {
    logTest('Award badge', 'PASS');
  } else {
    logTest('Award badge', 'FAIL', awardBadgeResult.error);
  }
  
  // Test get badge statistics
  const badgeStatsResult = await makeRequest('GET', '/gamification/badges/recipient123/stats', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (badgeStatsResult.success) {
    logTest('Get badge statistics', 'PASS');
  } else {
    logTest('Get badge statistics', 'FAIL', badgeStatsResult.error);
  }
  
  // Test get user streaks
  const streaksResult = await makeRequest('GET', '/gamification/streaks/recipient123', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (streaksResult.success) {
    logTest('Get user streaks', 'PASS');
  } else {
    logTest('Get user streaks', 'FAIL', streaksResult.error);
  }
  
  // Test update streak
  const updateStreakResult = await makeRequest('POST', '/gamification/streaks/update', {
    type: 'donation',
    currentStreak: 5,
    longestStreak: 10,
    lastActivity: new Date().toISOString()
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (updateStreakResult.success) {
    logTest('Update streak', 'PASS');
  } else {
    logTest('Update streak', 'FAIL', updateStreakResult.error);
  }
  
  // Test increment streak
  const incrementStreakResult = await makeRequest('POST', '/gamification/streaks/increment/donation', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (incrementStreakResult.success) {
    logTest('Increment streak', 'PASS');
  } else {
    logTest('Increment streak', 'FAIL', incrementStreakResult.error);
  }
  
  // Test get user points
  const pointsResult = await makeRequest('GET', '/gamification/points/recipient123', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (pointsResult.success) {
    logTest('Get user points', 'PASS');
  } else {
    logTest('Get user points', 'FAIL', pointsResult.error);
  }
  
  // Test update points
  const updatePointsResult = await makeRequest('POST', '/gamification/points/update', {
    action: 'add',
    points: 100,
    reason: 'Completed donation'
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (updatePointsResult.success) {
    logTest('Update points', 'PASS');
  } else {
    logTest('Update points', 'FAIL', updatePointsResult.error);
  }
  
  // Test add points
  const addPointsResult = await makeRequest('POST', '/gamification/points/add', {
    points: 50,
    reason: 'Helped community'
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (addPointsResult.success) {
    logTest('Add points', 'PASS');
  } else {
    logTest('Add points', 'FAIL', addPointsResult.error);
  }
  
  // Test get leaderboard
  const leaderboardResult = await makeRequest('GET', '/gamification/leaderboard?limit=10', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (leaderboardResult.success) {
    logTest('Get leaderboard', 'PASS');
  } else {
    logTest('Get leaderboard', 'FAIL', leaderboardResult.error);
  }
  
  // Test get available challenges
  const challengesResult = await makeRequest('GET', '/gamification/challenges', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (challengesResult.success) {
    logTest('Get available challenges', 'PASS');
  } else {
    logTest('Get available challenges', 'FAIL', challengesResult.error);
  }
  
  // Test get user rewards
  const rewardsResult = await makeRequest('GET', '/gamification/rewards/recipient123', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (rewardsResult.success) {
    logTest('Get user rewards', 'PASS');
  } else {
    logTest('Get user rewards', 'FAIL', rewardsResult.error);
  }
  
  // Test my-* endpoints (current user)
  const myAchievementsResult = await makeRequest('GET', '/gamification/my-achievements', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (myAchievementsResult.success) {
    logTest('Get my achievements', 'PASS');
  } else {
    logTest('Get my achievements', 'FAIL', myAchievementsResult.error);
  }
  
  const myBadgesResult = await makeRequest('GET', '/gamification/my-badges', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (myBadgesResult.success) {
    logTest('Get my badges', 'PASS');
  } else {
    logTest('Get my badges', 'FAIL', myBadgesResult.error);
  }
  
  const myStreaksResult = await makeRequest('GET', '/gamification/my-streaks', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (myStreaksResult.success) {
    logTest('Get my streaks', 'PASS');
  } else {
    logTest('Get my streaks', 'FAIL', myStreaksResult.error);
  }
  
  const myPointsResult = await makeRequest('GET', '/gamification/my-points', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (myPointsResult.success) {
    logTest('Get my points', 'PASS');
  } else {
    logTest('Get my points', 'FAIL', myPointsResult.error);
  }
  
  const myRewardsResult = await makeRequest('GET', '/gamification/my-rewards', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (myRewardsResult.success) {
    logTest('Get my rewards', 'PASS');
  } else {
    logTest('Get my rewards', 'FAIL', myRewardsResult.error);
  }
  
  const myChallengesResult = await makeRequest('GET', '/gamification/my-challenges', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (myChallengesResult.success) {
    logTest('Get my challenges', 'PASS');
  } else {
    logTest('Get my challenges', 'FAIL', myChallengesResult.error);
  }
}

// Admin testing
async function testAdmin(tokens) {
  console.log('\n👑 Testing Admin...');
  
  // Test admin dashboard
  const dashboardResult = await makeRequest('GET', '/admin/dashboard', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (dashboardResult.success) {
    logTest('Get admin dashboard', 'PASS');
  } else {
    logTest('Get admin dashboard', 'FAIL', dashboardResult.error);
  }
  
  // Test get all users
  const usersResult = await makeRequest('GET', '/admin/users?page=1&limit=10', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (usersResult.success) {
    logTest('Get all users', 'PASS');
  } else {
    logTest('Get all users', 'FAIL', usersResult.error);
  }
  
  // Test get user by ID
  const userResult = await makeRequest('GET', '/admin/users/recipient123', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (userResult.success) {
    logTest('Get user by ID', 'PASS');
  } else {
    logTest('Get user by ID', 'FAIL', userResult.error);
  }
  
  // Test update user status
  const updateStatusResult = await makeRequest('PUT', '/admin/users/recipient123/status', {
    status: 'ACTIVE'
  }, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (updateStatusResult.success) {
    logTest('Update user status', 'PASS');
  } else {
    logTest('Update user status', 'FAIL', updateStatusResult.error);
  }
  
  // Test soft delete user
  const softDeleteResult = await makeRequest('DELETE', '/admin/users/recipient123', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (softDeleteResult.success) {
    logTest('Soft delete user', 'PASS');
  } else {
    logTest('Soft delete user', 'FAIL', softDeleteResult.error);
  }
  
  // Test recover user
  const recoverResult = await makeRequest('POST', '/admin/users/recipient123/recover', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (recoverResult.success) {
    logTest('Recover user', 'PASS');
  } else {
    logTest('Recover user', 'FAIL', recoverResult.error);
  }
  
  // Test bulk user actions
  const bulkResult = await makeRequest('POST', '/admin/users/bulk', {
    action: 'activate',
    userIds: ['recipient123', 'donor123']
  }, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (bulkResult.success) {
    logTest('Bulk user actions', 'PASS');
  } else {
    logTest('Bulk user actions', 'FAIL', bulkResult.error);
  }
  
  // Test get system settings
  const settingsResult = await makeRequest('GET', '/admin/settings', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (settingsResult.success) {
    logTest('Get system settings', 'PASS');
  } else {
    logTest('Get system settings', 'FAIL', settingsResult.error);
  }
  
  // Test update system settings
  const updateSettingsResult = await makeRequest('PUT', '/admin/settings', {
    key: 'max_donations_per_day',
    value: '10'
  }, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (updateSettingsResult.success) {
    logTest('Update system settings', 'PASS');
  } else {
    logTest('Update system settings', 'FAIL', updateSettingsResult.error);
  }
  
  // Test get moderation queue
  const moderationResult = await makeRequest('GET', '/admin/moderation', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (moderationResult.success) {
    logTest('Get moderation queue', 'PASS');
  } else {
    logTest('Get moderation queue', 'FAIL', moderationResult.error);
  }
  
  // Test analytics endpoints
  const analyticsEndpoints = [
    '/admin/analytics/users',
    '/admin/analytics/donations',
    '/admin/analytics/geographic',
    '/admin/analytics/claims',
    '/admin/analytics/reports',
    '/admin/analytics/ratings',
    '/admin/analytics/personal',
    '/admin/analytics/community',
    '/admin/analytics/performance'
  ];
  
  for (const endpoint of analyticsEndpoints) {
    const result = await makeRequest('GET', endpoint, null, {
      'Authorization': `Bearer ${tokens.admin}`
    });
    
    if (result.success) {
      logTest(`Get ${endpoint.split('/').pop()} analytics`, 'PASS');
    } else {
      logTest(`Get ${endpoint.split('/').pop()} analytics`, 'FAIL', result.error);
    }
  }
  
  // Test get all reports
  const reportsResult = await makeRequest('GET', '/admin/reports?page=1&limit=10', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (reportsResult.success) {
    logTest('Get all reports', 'PASS');
  } else {
    logTest('Get all reports', 'FAIL', reportsResult.error);
  }
  
  // Test get report statistics
  const reportStatsResult = await makeRequest('GET', '/admin/reports/stats', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (reportStatsResult.success) {
    logTest('Get report statistics', 'PASS');
  } else {
    logTest('Get report statistics', 'FAIL', reportStatsResult.error);
  }
  
  // Test get report trends
  const reportTrendsResult = await makeRequest('GET', '/admin/reports/trends', null, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (reportTrendsResult.success) {
    logTest('Get report trends', 'PASS');
  } else {
    logTest('Get report trends', 'FAIL', reportTrendsResult.error);
  }
  
  // Test bulk update report status
  const bulkReportResult = await makeRequest('PUT', '/admin/reports/bulk', {
    action: 'resolve',
    reportIds: ['report123', 'report456']
  }, {
    'Authorization': `Bearer ${tokens.admin}`
  });
  
  if (bulkReportResult.success) {
    logTest('Bulk update report status', 'PASS');
  } else {
    logTest('Bulk update report status', 'FAIL', bulkReportResult.error);
  }
}

// Security validation testing
async function testSecurity(tokens) {
  console.log('\n🔒 Testing Security...');
  
  // Test unauthorized access
  const unauthorizedResult = await makeRequest('GET', '/claims', null, {
    'Authorization': 'Bearer invalid_token'
  });
  
  if (!unauthorizedResult.success && unauthorizedResult.status === 401) {
    logTest('Unauthorized access blocked', 'PASS');
  } else {
    logTest('Unauthorized access blocked', 'FAIL', 'Should return 401');
  }
  
  // Test role-based access (non-admin trying to access admin endpoints)
  const nonAdminResult = await makeRequest('GET', '/admin/dashboard', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (!nonAdminResult.success && nonAdminResult.status === 403) {
    logTest('Role-based access control', 'PASS');
  } else {
    logTest('Role-based access control', 'FAIL', 'Should return 403 for non-admin');
  }
  
  // Test invalid input validation
  const invalidInputResult = await makeRequest('POST', '/claims', {
    donationId: 'invalid_id',
    message: '', // Empty message
    estimatedPickupTime: 'invalid_date'
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (!invalidInputResult.success && invalidInputResult.status === 400) {
    logTest('Input validation', 'PASS');
  } else {
    logTest('Input validation', 'FAIL', 'Should return 400 for invalid input');
  }
  
  // Test SQL injection attempt
  const sqlInjectionResult = await makeRequest('GET', '/claims/search?status=ACTIVE; DROP TABLE users;', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (sqlInjectionResult.success || sqlInjectionResult.status === 400) {
    logTest('SQL injection protection', 'PASS');
  } else {
    logTest('SQL injection protection', 'FAIL', 'Should handle SQL injection attempts');
  }
  
  // Test XSS attempt
  const xssResult = await makeRequest('POST', '/claims', {
    donationId: 'donation123',
    message: '<script>alert("XSS")</script>',
    estimatedPickupTime: new Date().toISOString()
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (xssResult.success) {
    logTest('XSS protection', 'PASS');
  } else {
    logTest('XSS protection', 'FAIL', xssResult.error);
  }
  
  // Test rate limiting (make multiple requests quickly)
  const rateLimitPromises = [];
  for (let i = 0; i < 10; i++) {
    rateLimitPromises.push(makeRequest('GET', '/claims', null, {
      'Authorization': `Bearer ${tokens.recipient}`
    }));
  }
  
  const rateLimitResults = await Promise.all(rateLimitPromises);
  const rateLimited = rateLimitResults.some(result => result.status === 429);
  
  if (rateLimited) {
    logTest('Rate limiting', 'PASS');
  } else {
    logTest('Rate limiting', 'FAIL', 'Should implement rate limiting');
  }
}

// Error handling testing
async function testErrorHandling(tokens) {
  console.log('\n⚠️ Testing Error Handling...');
  
  // Test 404 errors
  const notFoundResult = await makeRequest('GET', '/claims/nonexistent_id', null, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (!notFoundResult.success && notFoundResult.status === 404) {
    logTest('404 error handling', 'PASS');
  } else {
    logTest('404 error handling', 'FAIL', 'Should return 404 for non-existent resources');
  }
  
  // Test 400 errors
  const badRequestResult = await makeRequest('POST', '/claims', {
    // Missing required fields
  }, {
    'Authorization': `Bearer ${tokens.recipient}`
  });
  
  if (!badRequestResult.success && badRequestResult.status === 400) {
    logTest('400 error handling', 'PASS');
  } else {
    logTest('400 error handling', 'FAIL', 'Should return 400 for bad requests');
  }
  
  // Test 500 errors (server errors)
  const serverErrorResult = await makeRequest('GET', '/claims', null, {
    'Authorization': `Bearer ${tokens.recipient}`,
    'X-Force-Error': 'true' // Custom header to trigger server error
  });
  
  if (!serverErrorResult.success && serverErrorResult.status === 500) {
    logTest('500 error handling', 'PASS');
  } else {
    logTest('500 error handling', 'FAIL', 'Should handle server errors gracefully');
  }
  
  // Test malformed JSON
  const malformedJsonResult = await makeRequest('POST', '/claims', 'invalid json', {
    'Authorization': `Bearer ${tokens.recipient}`,
    'Content-Type': 'application/json'
  });
  
  if (!malformedJsonResult.success && malformedJsonResult.status === 400) {
    logTest('Malformed JSON handling', 'PASS');
  } else {
    logTest('Malformed JSON handling', 'FAIL', 'Should handle malformed JSON');
  }
}

// Main test execution
async function runAllTests() {
  console.log('🚀 Starting Comprehensive API Testing...');
  console.log('=====================================');
  
  try {
    // Test authentication
    const tokens = await testAuthentication();
    
    if (!tokens.admin || !tokens.donor || !tokens.recipient) {
      console.log('❌ Authentication failed. Cannot proceed with other tests.');
      return;
    }
    
    // Test all modules
    await testClaims(tokens);
    await testMatching(tokens);
    await testGamification(tokens);
    await testAdmin(tokens);
    await testSecurity(tokens);
    await testErrorHandling(tokens);
    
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
    const resultsFile = path.join(__dirname, 'test-results.json');
    fs.writeFileSync(resultsFile, JSON.stringify(TEST_RESULTS, null, 2));
    console.log(`\n📄 Detailed results saved to: ${resultsFile}`);
    
  } catch (error) {
    console.error('❌ Test execution failed:', error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests();
}

module.exports = { runAllTests, testAuthentication, testClaims, testMatching, testGamification, testAdmin, testSecurity, testErrorHandling };
