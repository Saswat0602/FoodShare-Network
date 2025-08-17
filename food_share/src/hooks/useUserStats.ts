import { useGetUserStatsQuery } from '../redux/services/api';

export const useUserStats = () => {
  const { 
    data: userStats, 
    isLoading, 
    error, 
    refetch 
  } = useGetUserStatsQuery(undefined, { 
    skip: true // Don't auto-fetch, only fetch when called
  });

  return {
    totalDonations: userStats?.totalDonations || 0,
    totalClaims: userStats?.totalClaims || 0,
    recentActivity: userStats?.recentActivity || [],
    isLoading,
    error,
    refetch,
  };
};
