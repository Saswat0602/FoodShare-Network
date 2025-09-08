import axiosInstance from './axiosInstance';
import { 
  RealTimeActivity, 
  RealTimeAnalytics, 
  RealTimeAchievement, 
  RealTimeBadge, 
  RealTimeStreak,
  RealTimeImpactStat,
  RealTimeDonationResponse,
  ClaimResponse,
  PickupResponse,
  Donation,
  Claim,
  PickupAssignment
} from '../types';
import { 
  mapDonationStatus, 
  mapClaimStatus, 
  mapPickupStatus, 
  formatTimeAgo 
} from '../lib/statusMappers';

class RealTimeService {
  /**
   * Get real-time activities from server
   */
  async getRealTimeActivities(): Promise<RealTimeActivity[]> {
    try {
      const [donationsResponse, claimsResponse, pickupsResponse] = await Promise.all([
        axiosInstance.get('/donations?status=ACTIVE&limit=10'),
        axiosInstance.get('/claims?status=PENDING,CONFIRMED&limit=10'),
        axiosInstance.get('/pickups?status=ASSIGNED,EN_ROUTE&limit=10')
      ]);

      const activities: RealTimeActivity[] = [];

      // Process donations
      donationsResponse.data.donations?.forEach((donation: Donation) => {
        const statusInfo = mapDonationStatus(donation.status);
        activities.push({
          id: donation.id,
          title: donation.title,
          status: statusInfo.status,
          time: formatTimeAgo(donation.createdAt),
          icon: statusInfo.icon,
          type: 'donation',
          description: donation.description,
          donationId: donation.id,
          createdAt: donation.createdAt,
          updatedAt: donation.updatedAt
        });
      });

      // Process claims
      claimsResponse.data.claims?.forEach((claim: Claim) => {
        const statusInfo = mapClaimStatus(claim.status);
        activities.push({
          id: claim.id,
          title: `Claim: ${claim.donation?.title || 'Food Item'}`,
          status: statusInfo.status,
          time: formatTimeAgo(claim.createdAt),
          icon: statusInfo.icon,
          type: 'claim',
          description: `Claimed by ${claim.claimant?.profile?.firstName || 'User'}`,
          donationId: claim.donationId,
          createdAt: claim.createdAt,
          updatedAt: claim.updatedAt
        });
      });

      // Process pickups
      pickupsResponse.data.pickups?.forEach((pickup: PickupAssignment) => {
        const statusInfo = mapPickupStatus(pickup.status);
        activities.push({
          id: pickup.id,
          title: `Pickup: ${pickup.claim?.donation?.title || 'Food Item'}`,
          status: statusInfo.status,
          time: formatTimeAgo(pickup.assignedAt),
          icon: statusInfo.icon,
          type: 'pickup',
          description: `Assigned to ${pickup.volunteer?.profile?.firstName || 'Volunteer'}`,
          pickupId: pickup.id,
          createdAt: pickup.createdAt,
          updatedAt: pickup.updatedAt
        });
      });

      // Sort by creation date (newest first)
      return activities.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch (error) {
      console.error('Error fetching real-time activities:', error);
      return [];
    }
  }

  /**
   * Get real-time analytics from server
   */
  async getRealTimeAnalytics(): Promise<RealTimeAnalytics | null> {
    try {
      const response = await axiosInstance.get('/users/analytics');
      return response.data.analytics;
    } catch (error) {
      console.error('Error fetching real-time analytics:', error);
      return null;
    }
  }

  /**
   * Get real-time achievements from server
   */
  async getRealTimeAchievements(): Promise<RealTimeAchievement[]> {
    try {
      const response = await axiosInstance.get('/users/achievements');
      return response.data;
    } catch (error) {
      console.error('Error fetching real-time achievements:', error);
      return [];
    }
  }

  /**
   * Get real-time badges from server
   */
  async getRealTimeBadges(): Promise<RealTimeBadge[]> {
    try {
      const response = await axiosInstance.get('/users/badges');
      return response.data;
    } catch (error) {
      console.error('Error fetching real-time badges:', error);
      return [];
    }
  }

  /**
   * Get real-time streaks from server
   */
  async getRealTimeStreaks(): Promise<RealTimeStreak[]> {
    try {
      const response = await axiosInstance.get('/users/streaks');
      return response.data;
    } catch (error) {
      console.error('Error fetching real-time streaks:', error);
      return [];
    }
  }

  /**
   * Get real-time impact stats from server
   */
  async getRealTimeImpactStats(days: number = 30): Promise<RealTimeImpactStat[]> {
    try {
      const response = await axiosInstance.get(`/users/impact-stats?days=${days}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching real-time impact stats:', error);
      return [];
    }
  }

}

export const realTimeService = new RealTimeService();
export default realTimeService; 