import { useGetUserStatsQuery } from '../redux/services/api';

export const useUserStats = () => {
  const { 
    data: userStats, 
    isLoading, 
    error, 
    refetch 
  } = useGetUserStatsQuery(undefined, { 
    // Remove skip: true to allow the query to start properly
    // This will auto-fetch on component mount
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
