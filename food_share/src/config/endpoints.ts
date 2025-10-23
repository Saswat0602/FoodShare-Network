// Centralized API Endpoints Configuration
// This file contains all API endpoints organized by service

export const API_ENDPOINTS = {
  // Auth endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email',
    VERIFY_OTP: '/auth/verify-otp',
    GOOGLE_SIGN_IN: '/auth/google',
    GOOGLE_LOGIN: '/auth/google',
    FACEBOOK_SIGN_IN: '/auth/facebook',
    APPLE_SIGN_IN: '/auth/apple',
    CHANGE_PASSWORD: '/auth/change-password',
    UPDATE_PROFILE: '/auth/profile',
    FETCH_USER: '/auth/fetch-user',
    PROFILE: '/auth/profile',
  },

  // Analytics endpoints
  ANALYTICS: {
    OVERVIEW: '/analytics/overview',
    USERS: '/analytics/users',
    DONATIONS: '/analytics/donations',
    CLAIMS: '/analytics/claims',
    RATINGS: '/analytics/ratings',
    PERSONAL: '/analytics/personal',
    PERSONAL_IMPACT: '/analytics/personal/impact',
    COMMUNITY: '/analytics/community',
    GEOGRAPHIC: '/analytics/geographic',
    PERFORMANCE: '/analytics/performance',
    EXPORT: '/analytics/export',
    REPORTS: '/analytics/reports',
  },

  // Users endpoints
  USERS: {
    PROFILE: '/users/profile',
    UPDATE_PROFILE: '/users/profile',
    ANALYTICS: '/users/analytics',
    DONATIONS: '/users/donations',
    CLAIMS: '/users/claims',
    PUBLIC_PROFILE: (userId: string) => `/users/profile/${userId}/public`,
    GET_ADDRESSES: '/users/addresses',
    ADD_ADDRESS: '/users/addresses',
    UPDATE_ADDRESS: (addressId: string) => `/users/addresses/${addressId}`,
    DELETE_ADDRESS: (addressId: string) => `/users/addresses/${addressId}`,
    AVAILABLE_ROLES: '/users/roles/available',
    CHANGE_ROLE: '/users/roles/change',
    // Note: Achievements and badges moved to gamification system
    STREAKS: '/users/streaks',
    FOLLOWERS: '/users/followers',
    FOLLOWING: '/users/following',
    FOLLOW: (userId: string) => `/users/follow/${userId}`,
    UNFOLLOW: (userId: string) => `/users/follow/${userId}`,
    MUTUAL_FOLLOWERS: (userId: string) => `/users/mutual-followers/${userId}`,
    PREFERENCES: '/users/preferences',
    UPDATE_PREFERENCES: '/users/preferences',
    UPLOAD_AVATAR: '/users/avatar',
    DIETARY_PREFERENCES: '/users/dietary-preferences',
    UPDATE_DIETARY_PREFERENCES: '/users/dietary-preferences',
    IMPACT_STATS: '/users/impact-stats',
    ADD_IMPACT_STAT: '/users/impact-stats',
    // Social endpoints
    SOCIAL_FEED: '/users/social-feed',
    SOCIAL_RECOMMENDATIONS: '/users/social-recommendations',
    SOCIAL_NOTIFICATIONS: '/users/social-notifications',
    SOCIAL_SETTINGS: '/users/social-settings',
    SOCIAL_STATS: '/users/social-stats',
    SOCIAL_LEADERBOARD: '/users/social-leaderboard',
    SOCIAL_CHALLENGES: '/users/social-challenges',
    SOCIAL_GROUPS: '/users/social-groups',
    SOCIAL_EVENTS: '/users/social-events',
    SHARE_ACTIVITY: '/users/share-activity',
  },

  // Donations endpoints
  DONATIONS: {
    LIST: '/donations',
    CREATE: '/donations',
    GET_BY_ID: (id: string) => `/donations/${id}`,
    UPDATE: (id: string) => `/donations/${id}`,
    DELETE: (id: string) => `/donations/${id}`,
    NEARBY: '/donations/nearby',
    MY_DONATIONS: '/donations/my-donations',
    STATS: '/donations/stats',
    SEARCH: '/donations/search',
    SMART_MATCHES: '/donations/smart-matches',
    UPLOAD_IMAGES: '/donations/upload-images',
    TRENDS: '/donations/trends',
  },

  // Claims endpoints
  CLAIMS: {
    LIST: '/claims',
    CREATE: '/claims',
    GET_BY_ID: (id: string) => `/claims/${id}`,
    UPDATE: (id: string) => `/claims/${id}`,
    CONFIRM: (id: string) => `/claims/${id}/confirm`,
    CANCEL: (id: string) => `/claims/${id}/cancel`,
    COMPLETE: (id: string) => `/claims/${id}/complete`,
    TIMELINE: (id: string) => `/claims/${id}/timeline`,
    STATS: '/claims/stats',
    SEARCH: '/claims/search',
  },


  // Notifications endpoints
  NOTIFICATIONS: {
    LIST: '/notifications',
    GET_BY_ID: (id: string) => `/notifications/${id}`,
    MARK_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/mark-all-read',
    DELETE: (id: string) => `/notifications/${id}`,
    SETTINGS: '/notifications/settings',
    UPDATE_SETTINGS: '/notifications/settings',
    ADD_PUSH_TOKEN: '/notifications/push-tokens',
    REMOVE_PUSH_TOKEN: '/notifications/push-tokens/remove',
    STATS: '/notifications/stats',
  },

  // Ratings endpoints
  RATINGS: {
    LIST: '/ratings',
    CREATE: '/ratings',
    GET_BY_ID: (id: string) => `/ratings/${id}`,
    DETAILS: (id: string) => `/ratings/${id}`,
    UPDATE: (id: string) => `/ratings/${id}`,
    DELETE: (id: string) => `/ratings/${id}`,
    STATS: '/ratings/stats',
    TOP_USERS: '/ratings/top-users',
    USER_RATINGS: (userId: string) => `/ratings/user/${userId}`,
    DONATION_RATINGS: (donationId: string) => `/ratings/donation/${donationId}`,
  },

  // Schedules endpoints
  SCHEDULES: {
    LIST: '/schedules',
    CREATE: '/schedules',
    GET_BY_ID: (id: string) => `/schedules/${id}`,
    UPDATE: (id: string) => `/schedules/${id}`,
    DELETE: (id: string) => `/schedules/${id}`,
    MY_SCHEDULES: '/schedules/my-schedules',
    AVAILABLE_SLOTS: '/schedules/available-slots',
    BOOK_SLOT: (id: string) => `/schedules/${id}/book`,
    CANCEL_SLOT: (id: string) => `/schedules/${id}/cancel`,
  },

  // Pickups endpoints
  PICKUPS: {
    LIST: '/pickups',
    CREATE: '/pickups',
    GET_BY_ID: (id: string) => `/pickups/${id}`,
    DETAILS: (id: string) => `/pickups/${id}`,
    UPDATE: (id: string) => `/pickups/${id}`,
    DELETE: (id: string) => `/pickups/${id}`,
    START: (id: string) => `/pickups/${id}/start`,
    COMPLETE: (id: string) => `/pickups/${id}/complete`,
    CANCEL: (id: string) => `/pickups/${id}/cancel`,
    MY_PICKUPS: '/pickups/my-pickups',
    NEARBY: '/pickups/nearby',
  },

  // Search endpoints
  SEARCH: {
    GLOBAL: '/search',
    DONATIONS: '/search/donations',
    USERS: '/search/users',
    CLAIMS: '/search/claims',
    ORGANIZATIONS: '/search/organizations',
    LOCATIONS: '/search/locations',
    SUGGESTIONS: '/search/suggestions',
    POPULAR: '/search/popular',
    SAVE: '/search/save',
    SAVED: '/search/saved',
    DELETE_SAVED: (id: string) => `/search/saved/${id}`,
    ANALYTICS: '/search/analytics',
  },

  // Social endpoints
  SOCIAL: {
    FEED: '/social/feed',
    POSTS: '/social/posts',
    CREATE_POST: '/social/posts',
    GET_POST: (id: string) => `/social/posts/${id}`,
    UPDATE_POST: (id: string) => `/social/posts/${id}`,
    DELETE_POST: (id: string) => `/social/posts/${id}`,
    LIKE_POST: (id: string) => `/social/posts/${id}/like`,
    UNLIKE_POST: (id: string) => `/social/posts/${id}/unlike`,
    COMMENT_POST: (id: string) => `/social/posts/${id}/comments`,
    GROUPS: '/social/groups',
    EVENTS: '/social/events',
  },

  // Gamification endpoints
  GAMIFICATION: {
    // Achievements
    ACHIEVEMENTS: '/gamification/achievements',
    USER_ACHIEVEMENTS: (userId: string) => `/gamification/achievements/${userId}`,
    UNLOCK_ACHIEVEMENT: '/gamification/unlock-achievement',
    ACHIEVEMENT_STATS: (userId: string) => `/gamification/achievements/${userId}/stats`,
    
    // Badges
    BADGES: '/gamification/badges',
    USER_BADGES: (userId: string) => `/gamification/badges/${userId}`,
    AWARD_BADGE: '/gamification/award-badge',
    BADGE_STATS: (userId: string) => `/gamification/badges/${userId}/stats`,
    
    // Streaks
    STREAKS: '/gamification/streaks',
    USER_STREAKS: (userId: string) => `/gamification/streaks/${userId}`,
    UPDATE_STREAK: '/gamification/update-streak',
    STREAK_STATS: (userId: string) => `/gamification/streaks/${userId}/stats`,
    
    // Points
    POINTS: '/gamification/points',
    USER_POINTS: (userId: string) => `/gamification/points/${userId}`,
    UPDATE_POINTS: '/gamification/update-points',
    POINTS_HISTORY: (userId: string) => `/gamification/points/${userId}/history`,
    
    // Leaderboard
    LEADERBOARD: '/gamification/leaderboard',
    GLOBAL_LEADERBOARD: '/gamification/leaderboard/global',
    WEEKLY_LEADERBOARD: '/gamification/leaderboard/weekly',
    MONTHLY_LEADERBOARD: '/gamification/leaderboard/monthly',
    USER_RANK: (userId: string) => `/gamification/leaderboard/${userId}/rank`,
    
    // Challenges & Rewards
    CHALLENGES: '/gamification/challenges',
    ACTIVE_CHALLENGES: '/gamification/challenges/active',
    USER_CHALLENGES: (userId: string) => `/gamification/challenges/${userId}`,
    REWARDS: '/gamification/rewards',
    USER_REWARDS: (userId: string) => `/gamification/rewards/${userId}`,
    CLAIM_REWARD: (rewardId: string) => `/gamification/rewards/${rewardId}/claim`,
    
    // Stats
    STATS: (userId: string) => `/gamification/stats/${userId}`,
    OVERVIEW: (userId: string) => `/gamification/overview/${userId}`,
  },

  // Matching endpoints
  MATCHING: {
    SMART_MATCHES: '/matching/smart-matches',
    PREFERENCES: '/matching/preferences',
    UPDATE_PREFERENCES: '/matching/preferences',
    CREATE_PREFERENCES: '/matching/preferences',
    DELETE_PREFERENCES: '/matching/preferences',
    RESET_PREFERENCES: '/matching/preferences/reset',
    PERSONALIZED_RECOMMENDATIONS: '/matching/personalized-recommendations',
    MATCH_HISTORY: '/matching/history',
    SUGGESTIONS: '/matching/suggestions',
    SEARCH: '/matching/search',
    INSIGHTS: '/matching/insights',
    STATS: '/matching/stats',
    HISTORY: '/matching/history',
    AVAILABILITY_ALERTS: '/matching/availability-alerts',
    SETTINGS: '/matching/settings',
    GENERATE_REPORT: '/matching/generate-report',
    REPORTS: '/matching/reports',
    DOWNLOAD_REPORT: '/matching/download-report',
    LIVE_MATCHES: '/matching/live-matches',
    LIKE_MATCH: '/matching/like',
    SAVE_MATCH: '/matching/save',
    SAVED_MATCHES: '/matching/saved-matches',
    FEEDBACK: '/matching/feedback',
    IMPROVE: '/matching/improve',
  },

  // Cache endpoints
  CACHE: {
    CLEAR: '/cache/clear',
    STATS: '/cache/stats',
    INVALIDATE: (key: string) => `/cache/invalidate/${key}`,
  },

  // Reports endpoints
  REPORTS: {
    CREATE: '/reports',
    LIST: '/reports',
    MY_REPORTS: '/reports/my-reports',
    GET_BY_ID: (id: string) => `/reports/${id}`,
    UPDATE_STATUS: (id: string) => `/reports/${id}/status`,
    STATS: '/reports/stats',
    TRENDS: '/reports/trends',
    BY_TYPE: (type: string) => `/reports/type/${type}`,
    BULK_UPDATE: '/reports/bulk-update',
  },
};

export default API_ENDPOINTS;
