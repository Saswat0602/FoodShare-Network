import { useGetUserStatsQuery } from '../redux/services/api';

export const useUserStats = () => {
  const { 
    data: userStats, 
    isLoading, 
    error, 
    refetch 
  } = useGetUserStatsQuery(undefined, { 
    // Ensure the query runs properly without conditions that might abort it
    skip: false,
    // Add error handling to prevent aborts
    refetchOnMountOrArgChange: true,
    // Keep data for a reasonable time
    keepUnusedDataFor: 300,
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
