import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_CONFIG } from '../../config';
import { API_ENDPOINTS } from '../../config/endpoints';
import { getAccessToken } from '../../utils/secureTokenStorage';
import { logger } from '../../utils/logger';
// Define analytics types locally
interface AnalyticsOverview {
  totalDonations: number;
  totalClaims: number;
  totalUsers: number;
  totalImpact: number;
}

interface DonationAnalytics {
  totalDonations: number;
  activeDonations: number;
  completedDonations: number;
}

interface ClaimAnalytics {
  totalClaims: number;
  pendingClaims: number;
  completedClaims: number;
}

interface GeographicAnalytics {
  topRegions: Array<{ region: string; count: number }>;
  coverage: number;
}

interface PerformanceAnalytics {
  responseTime: number;
  successRate: number;
  userSatisfaction: number;
}

interface UserAnalytics {
  totalUsers: number;
  activeUsers: number;
  newUsers: number;
}
import type { Claim, ClaimFilters, CreateClaimData, UpdateClaimData, ClaimStatus } from '../../types';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_CONFIG.BASE_URL,
    prepareHeaders: async (headers) => {
      try {
        const token = await getAccessToken();
        if (token) {
          headers.set('Authorization', `Bearer ${token}`);
        }
      } catch (error) {
        logger.error('Error getting token:', error);
      }
      return headers;
    },
    // Handle authentication errors globally
    validateStatus: (response) => {
      // Don't treat 401/403 as errors for data fetching
      return response.status < 500;
    },
  }),
  tagTypes: ['Analytics', 'Claims', 'Donations', 'Notifications', 'UserStats'],
  // Disable all caching to prevent infinite loops
  keepUnusedDataFor: 0,
  refetchOnMountOrArgChange: false, // Don't refetch on mount
  refetchOnFocus: false, // Don't refetch on focus
  refetchOnReconnect: false, // Don't refetch on reconnect
  endpoints: (builder) => ({
    getAnalyticsOverview: builder.query<AnalyticsOverview, void>({
      query: () => API_ENDPOINTS.ANALYTICS.OVERVIEW,
      providesTags: ['Analytics'],
      // Disable auto-fetching completely
      keepUnusedDataFor: 0,
    }),
    getDonationAnalytics: builder.query<DonationAnalytics, void>({
      query: () => API_ENDPOINTS.ANALYTICS.DONATIONS,
      providesTags: ['Analytics'],
      keepUnusedDataFor: 0,
    }),
    getClaimAnalytics: builder.query<ClaimAnalytics, void>({
      query: () => API_ENDPOINTS.ANALYTICS.CLAIMS,
      providesTags: ['Analytics'],
      keepUnusedDataFor: 0,
    }),
    getGeographicAnalytics: builder.query<GeographicAnalytics, void>({
      query: () => API_ENDPOINTS.ANALYTICS.GEOGRAPHIC,
      providesTags: ['Analytics'],
      keepUnusedDataFor: 0,
    }),
    getPerformanceAnalytics: builder.query<PerformanceAnalytics, void>({
      query: () => API_ENDPOINTS.ANALYTICS.PERFORMANCE,
      providesTags: ['Analytics'],
      keepUnusedDataFor: 0,
    }),
    getUserAnalytics: builder.query<UserAnalytics, void>({
      query: () => API_ENDPOINTS.ANALYTICS.USERS,
      providesTags: ['Analytics'],
      keepUnusedDataFor: 0,
    }),
    getPersonalAnalytics: builder.query<any, void>({
      query: () => API_ENDPOINTS.ANALYTICS.PERSONAL,
      providesTags: ['Analytics'],
      keepUnusedDataFor: 0,
    }),

    // Claims
    getClaims: builder.query<Claim[], Partial<ClaimFilters> | void>({
      query: (filters) => ({
        url: API_ENDPOINTS.CLAIMS.LIST,
        params: filters as any,
      }),
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Claims' as const, id })), 'Claims']
          : ['Claims'],
    }),
    getClaimById: builder.query<Claim, string>({
      query: (id) => API_ENDPOINTS.CLAIMS.GET_BY_ID(id),
      providesTags: (_r, _e, id) => [{ type: 'Claims', id }],
    }),
    createClaim: builder.mutation<Claim, CreateClaimData>({
      query: (body) => ({ url: API_ENDPOINTS.CLAIMS.CREATE, method: 'POST', body }),
      invalidatesTags: ['Claims'],
    }),
    updateClaim: builder.mutation<Claim, { id: string; data: UpdateClaimData }>({
      query: ({ id, data }) => ({ url: API_ENDPOINTS.CLAIMS.UPDATE(id), method: 'PUT', body: data }),
      invalidatesTags: (_r, _e, arg) => [{ type: 'Claims', id: arg.id }, 'Claims'],
    }),
    confirmClaim: builder.mutation<Claim, { id: string; data: UpdateClaimData }>({
      query: ({ id, data }) => ({ url: API_ENDPOINTS.CLAIMS.CONFIRM(id), method: 'POST', body: data }),
      invalidatesTags: (_r, _e, arg) => [{ type: 'Claims', id: arg.id }, 'Claims'],
    }),
    cancelClaim: builder.mutation<Claim, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: API_ENDPOINTS.CLAIMS.CANCEL(id), method: 'POST', body: { reason } }),
      invalidatesTags: (_r, _e, arg) => [{ type: 'Claims', id: arg.id }, 'Claims'],
    }),
    completeClaim: builder.mutation<Claim, string>({
      query: (id) => ({ url: API_ENDPOINTS.CLAIMS.COMPLETE(id), method: 'POST' }),
      invalidatesTags: (_r, _e, id) => [{ type: 'Claims', id }, 'Claims'],
    }),
    getClaimStats: builder.query<any, void>({
      query: () => API_ENDPOINTS.CLAIMS.STATS,
      providesTags: ['Claims'],
    }),

    // Donations
    getDonations: builder.query<import('../../types').Donation[], Partial<import('../../types').DonationFilters> | void>({
      query: (filters) => ({ url: API_ENDPOINTS.DONATIONS.LIST, params: filters as any }),
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Donations' as const, id })), 'Donations']
          : ['Donations'],
    }),
    getDonationById: builder.query<import('../../types').Donation, string>({
      query: (id) => API_ENDPOINTS.DONATIONS.GET_BY_ID(id),
      providesTags: (_r, _e, id) => [{ type: 'Donations', id }],
    }),
    createDonation: builder.mutation<import('../../types').Donation, import('../../types').CreateDonationData>({
      query: (body) => ({ url: API_ENDPOINTS.DONATIONS.CREATE, method: 'POST', body }),
      invalidatesTags: ['Donations'],
    }),
    updateDonation: builder.mutation<import('../../types').Donation, { id: string; data: Partial<import('../../types').CreateDonationData> & { status?: string } }>({
      query: ({ id, data }) => ({ url: API_ENDPOINTS.DONATIONS.UPDATE(id), method: 'PUT', body: data }),
      invalidatesTags: (_r, _e, arg) => [{ type: 'Donations', id: arg.id }, 'Donations'],
    }),
    deleteDonation: builder.mutation<{ message?: string }, string>({
      query: (id) => ({ url: API_ENDPOINTS.DONATIONS.DELETE(id), method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [{ type: 'Donations', id }, 'Donations'],
    }),
    getMyDonations: builder.query<import('../../types').Donation[], { page?: number; limit?: number; status?: string } | void>({
      query: (params) => ({ url: API_ENDPOINTS.DONATIONS.MY_DONATIONS, params: params as any }),
      providesTags: ['Donations'],
    }),
    searchDonations: builder.query<import('../../types').Donation[], { q: string } & Partial<import('../../types').DonationFilters>>({
      query: ({ q, ...filters }) => ({ url: API_ENDPOINTS.SEARCH.DONATIONS, params: { q, ...filters } as any }),
      providesTags: ['Donations'],
    }),

    // Notifications
    getNotifications: builder.query<import('../../types').Notification[], { page?: number; limit?: number; unreadOnly?: boolean; type?: string } | void>({
      query: (filters) => ({ url: API_ENDPOINTS.NOTIFICATIONS.LIST, params: filters as any }),
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Notifications' as const, id })), 'Notifications']
          : ['Notifications'],
    }),
    getNotificationById: builder.query<import('../../types').Notification, string>({
      query: (id) => API_ENDPOINTS.NOTIFICATIONS.GET_BY_ID(id),
      providesTags: (_r, _e, id) => [{ type: 'Notifications', id }],
    }),
    markNotificationAsRead: builder.mutation<import('../../types').Notification, string>({
      query: (id) => ({ url: API_ENDPOINTS.NOTIFICATIONS.MARK_READ(id), method: 'PUT' }),
      invalidatesTags: (_r, _e, id) => [{ type: 'Notifications', id }, 'Notifications'],
    }),
    markAllNotificationsAsRead: builder.mutation<{ message: string; updatedCount: number }, void>({
      query: () => ({ url: API_ENDPOINTS.NOTIFICATIONS.MARK_ALL_READ, method: 'PUT' }),
      invalidatesTags: ['Notifications'],
    }),
    deleteNotification: builder.mutation<{ message?: string }, string>({
      query: (id) => ({ url: API_ENDPOINTS.NOTIFICATIONS.DELETE(id), method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [{ type: 'Notifications', id }, 'Notifications'],
    }),
    getNotificationSettings: builder.query<any, void>({
      query: () => API_ENDPOINTS.NOTIFICATIONS.SETTINGS,
      providesTags: ['Notifications'],
    }),

    // Simple User Analytics - just basic stats
    getUserStats: builder.query<{
      totalDonations: number;
      totalClaims: number;
      recentActivity: Array<{
        id: string;
        type: 'donation' | 'claim';
        title: string;
        date: string;
      }>;
    }, void>({
      query: () => '/users/me/stats',
      providesTags: ['UserStats'],
      // Disable auto-fetching to prevent infinite loops
      keepUnusedDataFor: 300, // Keep for 5 minutes
    }),
    updateNotificationSettings: builder.mutation<any, any>({
      query: (settings) => ({ url: API_ENDPOINTS.NOTIFICATIONS.UPDATE_SETTINGS, method: 'PUT', body: settings }),
      invalidatesTags: ['Notifications'],
    }),
  }),
});

export const {
  useGetAnalyticsOverviewQuery,
  useGetDonationAnalyticsQuery,
  useGetClaimAnalyticsQuery,
  useGetGeographicAnalyticsQuery,
  useGetPerformanceAnalyticsQuery,
  useGetUserAnalyticsQuery,
  // Claims
  useGetClaimsQuery,
  useGetClaimByIdQuery,
  useCreateClaimMutation,
  useUpdateClaimMutation,
  useConfirmClaimMutation,
  useCancelClaimMutation,
  useCompleteClaimMutation,
  useGetClaimStatsQuery,
  // Donations
  useGetDonationsQuery,
  useGetDonationByIdQuery,
  useCreateDonationMutation,
  useUpdateDonationMutation,
  useDeleteDonationMutation,
  useGetMyDonationsQuery,
  useSearchDonationsQuery,
  // Notifications
  useGetNotificationsQuery,
  useGetNotificationByIdQuery,
  useMarkNotificationAsReadMutation,
  useMarkAllNotificationsAsReadMutation,
  useDeleteNotificationMutation,
  useGetNotificationSettingsQuery,
  useUpdateNotificationSettingsMutation,
  useGetUserStatsQuery,
  useGetPersonalAnalyticsQuery,
} = api;


