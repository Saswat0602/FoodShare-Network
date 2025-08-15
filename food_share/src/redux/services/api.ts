import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { API_CONFIG } from '../../config';
import type {
  AnalyticsOverview,
  DonationAnalytics,
  ClaimAnalytics,
  GeographicAnalytics,
  PerformanceAnalytics,
  UserAnalytics,
} from '../../services/analyticsService';
import type { Claim, ClaimFilters, CreateClaimDto, UpdateClaimDto, ClaimStats } from '../../types';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ baseUrl: API_CONFIG.BASE_URL }),
  tagTypes: ['Claims', 'Donations'],
  endpoints: (builder) => ({
    getAnalyticsOverview: builder.query<AnalyticsOverview, void>({
      query: () => '/analytics/overview',
    }),
    getDonationAnalytics: builder.query<DonationAnalytics, void>({
      query: () => '/analytics/donations',
    }),
    getClaimAnalytics: builder.query<ClaimAnalytics, void>({
      query: () => '/analytics/claims',
    }),
    getGeographicAnalytics: builder.query<GeographicAnalytics, void>({
      query: () => '/analytics/geographic',
    }),
    getPerformanceAnalytics: builder.query<PerformanceAnalytics, void>({
      query: () => '/analytics/performance',
    }),
    getUserAnalytics: builder.query<UserAnalytics, void>({
      query: () => '/analytics/users',
    }),

    // Claims
    getClaims: builder.query<Claim[], Partial<ClaimFilters> | void>({
      query: (filters) => ({
        url: '/claims',
        params: filters as any,
      }),
      providesTags: ['Claims'],
    }),
    getClaimById: builder.query<Claim, string>({
      query: (id) => `/claims/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Claims', id }],
    }),
    createClaim: builder.mutation<Claim, CreateClaimDto>({
      query: (body) => ({ url: '/claims', method: 'POST', body }),
      invalidatesTags: ['Claims'],
    }),
    updateClaim: builder.mutation<Claim, { id: string; data: UpdateClaimDto }>({
      query: ({ id, data }) => ({ url: `/claims/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (_r, _e, arg) => [{ type: 'Claims', id: arg.id }, 'Claims'],
    }),
    confirmClaim: builder.mutation<Claim, { id: string; data: UpdateClaimDto }>({
      query: ({ id, data }) => ({ url: `/claims/${id}/confirm`, method: 'POST', body: data }),
      invalidatesTags: (_r, _e, arg) => [{ type: 'Claims', id: arg.id }, 'Claims'],
    }),
    cancelClaim: builder.mutation<Claim, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/claims/${id}/cancel`, method: 'POST', body: { reason } }),
      invalidatesTags: (_r, _e, arg) => [{ type: 'Claims', id: arg.id }, 'Claims'],
    }),
    completeClaim: builder.mutation<Claim, string>({
      query: (id) => ({ url: `/claims/${id}/complete`, method: 'POST' }),
      invalidatesTags: (_r, _e, id) => [{ type: 'Claims', id }, 'Claims'],
    }),
    getClaimStats: builder.query<ClaimStats, void>({
      query: () => '/claims/stats',
      providesTags: ['Claims'],
    }),

    // Donations
    getDonations: builder.query<import('../../types').Donation[], Partial<import('../../types').DonationFilters> | void>({
      query: (filters) => ({ url: '/donations', params: filters as any }),
      providesTags: ['Donations'],
    }),
    getDonationById: builder.query<import('../../types').Donation, string>({
      query: (id) => `/donations/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Donations', id }],
    }),
    createDonation: builder.mutation<import('../../types').Donation, import('../../types').CreateDonationData>({
      query: (body) => ({ url: '/donations', method: 'POST', body }),
      invalidatesTags: ['Donations'],
    }),
    updateDonation: builder.mutation<import('../../types').Donation, { id: string; data: Partial<import('../../types').CreateDonationData> & { status?: string } }>({
      query: ({ id, data }) => ({ url: `/donations/${id}`, method: 'PUT', body: data }),
      invalidatesTags: (_r, _e, arg) => [{ type: 'Donations', id: arg.id }, 'Donations'],
    }),
    deleteDonation: builder.mutation<{ message?: string }, string>({
      query: (id) => ({ url: `/donations/${id}`, method: 'DELETE' }),
      invalidatesTags: (_r, _e, id) => [{ type: 'Donations', id }, 'Donations'],
    }),
    getMyDonations: builder.query<import('../../types').Donation[], { page?: number; limit?: number; status?: string } | void>({
      query: (params) => ({ url: '/donations/my-donations', params: params as any }),
      providesTags: ['Donations'],
    }),
    searchDonations: builder.query<import('../../types').Donation[], { q: string } & Partial<import('../../types').DonationFilters>>({
      query: ({ q, ...filters }) => ({ url: '/search/donations', params: { q, ...filters } as any }),
      providesTags: ['Donations'],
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
} = api;


