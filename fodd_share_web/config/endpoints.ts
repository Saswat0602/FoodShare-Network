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
    ACHIEVEMENTS: '/users/achievements',
    BADGES: '/users/badges',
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

  // Analytics endpoints
  ANALYTICS: {
    OVERVIEW: '/analytics/overview',
    PERSONAL: '/analytics/personal',
    COMMUNITY: '/analytics/community',
    GEOGRAPHIC: '/analytics/geographic',
    PERFORMANCE: '/analytics/performance',
    EXPORT: '/analytics/export',
    REAL_TIME: '/analytics/real-time',
    INSIGHTS: '/analytics/insights',
  },

  // Notifications endpoints
  NOTIFICATIONS: {
    LIST: '/notifications',
    MARK_AS_READ: (id: string) => `/notifications/${id}/read`,
    MARK_ALL_AS_READ: '/notifications/mark-all-read',
    DELETE: (id: string) => `/notifications/${id}`,
    SETTINGS: '/notifications/settings',
    UPDATE_SETTINGS: '/notifications/settings',
    SUBSCRIBE_PUSH: '/notifications/push/subscribe',
    UNSUBSCRIBE_PUSH: '/notifications/push/unsubscribe',
  },

  // Ratings endpoints
  RATINGS: {
    LIST: '/ratings',
    CREATE: '/ratings',
    GET_BY_ID: (id: string) => `/ratings/${id}`,
    UPDATE: (id: string) => `/ratings/${id}`,
    DELETE: (id: string) => `/ratings/${id}`,
    USER_RATINGS: (userId: string) => `/ratings/user/${userId}`,
    DONATION_RATINGS: (donationId: string) => `/ratings/donation/${donationId}`,
    STATS: '/ratings/stats',
    AVERAGE: '/ratings/average',
  },

  // Pickups endpoints
  PICKUPS: {
    LIST: '/pickups',
    CREATE: '/pickups',
    GET_BY_ID: (id: string) => `/pickups/${id}`,
    UPDATE: (id: string) => `/pickups/${id}`,
    DELETE: (id: string) => `/pickups/${id}`,
    USER_PICKUPS: (userId: string) => `/pickups/user/${userId}`,
    DONATION_PICKUPS: (donationId: string) => `/pickups/donation/${donationId}`,
    ACCEPT: (id: string) => `/pickups/${id}/accept`,
    REJECT: (id: string) => `/pickups/${id}/reject`,
    COMPLETE: (id: string) => `/pickups/${id}/complete`,
    NEARBY: '/pickups/nearby',
    STATS: '/pickups/stats',
  },

  // Search endpoints
  SEARCH: {
    DONATIONS: '/search/donations',
    USERS: '/search/users',
    ORGANIZATIONS: '/search/organizations',
    SUGGESTIONS: '/search/suggestions',
    TRENDING: '/search/trending',
    ANALYTICS: '/search/analytics',
    ADVANCED: '/search/advanced',
  },

  // Matching endpoints
  MATCHING: {
    LIST: '/matching',
    CREATE: '/matching',
    GET_BY_ID: (id: string) => `/matching/${id}`,
    UPDATE: (id: string) => `/matching/${id}`,
    DELETE: (id: string) => `/matching/${id}`,
    USER_MATCHES: (userId: string) => `/matching/user/${userId}`,
    DONATION_MATCHES: (donationId: string) => `/matching/donation/${donationId}`,
    ACCEPT: (id: string) => `/matching/${id}/accept`,
    REJECT: (id: string) => `/matching/${id}/reject`,
    PREFERENCES: '/matching/preferences',
    UPDATE_PREFERENCES: '/matching/preferences',
    SUGGESTIONS: '/matching/suggestions',
    STATS: '/matching/stats',
  },

  // Admin endpoints
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
    USERS: '/admin/users',
    USER_STATUS: (userId: string) => `/admin/users/${userId}/status`,
    DELETE_USER: (userId: string) => `/admin/users/${userId}`,
    REPORTS: '/admin/reports',
    REPORT_STATUS: (reportId: string) => `/admin/reports/${reportId}`,
    SYSTEM_STATS: '/admin/system/stats',
    BROADCAST_NOTIFICATION: '/admin/notifications/broadcast',
    EXPORT_USERS: '/admin/export/users',
    EXPORT_DONATIONS: '/admin/export/donations',
    ANALYTICS: {
      USERS: '/admin/analytics/users',
      DONATIONS: '/admin/analytics/donations',
      GEOGRAPHIC: '/admin/analytics/geographic',
    },
  },

  // Social endpoints
  SOCIAL: {
    FEED: '/social/feed',
    RECOMMENDATIONS: '/social/recommendations',
    NOTIFICATIONS: '/social/notifications',
    SETTINGS: '/social/settings',
    UPDATE_SETTINGS: '/social/settings',
    CREATE_ACTIVITY: '/social/activities',
    LIKE_ACTIVITY: (activityId: string) => `/social/activities/${activityId}/like`,
    UNLIKE_ACTIVITY: (activityId: string) => `/social/activities/${activityId}/unlike`,
    COMMENT_ACTIVITY: (activityId: string) => `/social/activities/${activityId}/comments`,
    GET_COMMENTS: (activityId: string) => `/social/activities/${activityId}/comments`,
  },

  // Real-time endpoints
  REALTIME: {
    WEBSOCKET: '/ws',
    EVENTS: '/realtime/events',
    SUBSCRIBE: '/realtime/subscribe',
    UNSUBSCRIBE: '/realtime/unsubscribe',
  },

  // Upload endpoints
  UPLOAD: {
    IMAGE: '/upload/image',
    AVATAR: '/upload/avatar',
    DOCUMENT: '/upload/document',
  },

  // Health check
  HEALTH: {
    CHECK: '/health',
    STATUS: '/health/status',
  },
};
