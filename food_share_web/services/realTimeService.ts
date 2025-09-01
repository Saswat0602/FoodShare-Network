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
        activities.push({
          id: donation.id,
          title: donation.title,
          status: this.mapDonationStatus(donation.status),
          time: this.formatTimeAgo(donation.createdAt),
          icon: 'gift',
          type: 'donation',
          description: donation.description,
          donationId: donation.id,
          createdAt: donation.createdAt,
          updatedAt: donation.updatedAt
        });
      });

      // Process claims
      claimsResponse.data.claims?.forEach((claim: Claim) => {
        activities.push({
          id: claim.id,
          title: `Claim: ${claim.donation?.title || 'Food Item'}`,
          status: this.mapClaimStatus(claim.status),
          time: this.formatTimeAgo(claim.createdAt),
          icon: 'check-circle',
          type: 'claim',
          description: `Claimed by ${claim.claimant?.profile?.firstName || 'User'}`,
          donationId: claim.donationId,
          createdAt: claim.createdAt,
          updatedAt: claim.updatedAt
        });
      });

      // Process pickups
      pickupsResponse.data.pickups?.forEach((pickup: PickupAssignment) => {
        activities.push({
          id: pickup.id,
          title: `Pickup: ${pickup.claim?.donation?.title || 'Food Item'}`,
          status: this.mapPickupStatus(pickup.status),
          time: this.formatTimeAgo(pickup.assignedAt),
          icon: 'truck',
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

  /**
   * Map donation status to activity status
   */
  private mapDonationStatus(status: string): RealTimeActivity['status'] {
    switch (status) {
      case 'ACTIVE': return 'available';
      case 'CLAIMED': return 'scheduled';
      case 'PICKED_UP': return 'in_progress';
      case 'COMPLETED': return 'completed';
      case 'EXPIRED': return 'expired';
      case 'CANCELLED': return 'cancelled';
      default: return 'available';
    }
  }

  /**
   * Map claim status to activity status
   */
  private mapClaimStatus(status: string): RealTimeActivity['status'] {
    switch (status) {
      case 'PENDING': return 'scheduled';
      case 'CONFIRMED': return 'scheduled';
      case 'SCHEDULED': return 'scheduled';
      case 'IN_TRANSIT': return 'in_progress';
      case 'DELIVERED': return 'completed';
      case 'COMPLETED': return 'completed';
      case 'CANCELLED': return 'cancelled';
      case 'EXPIRED': return 'expired';
      default: return 'scheduled';
    }
  }

  /**
   * Map pickup status to activity status
   */
  private mapPickupStatus(status: string): RealTimeActivity['status'] {
    switch (status) {
      case 'ASSIGNED': return 'scheduled';
      case 'ACCEPTED': return 'scheduled';
      case 'EN_ROUTE': return 'in_progress';
      case 'ARRIVED': return 'in_progress';
      case 'PICKED_UP': return 'completed';
      case 'DELIVERED': return 'completed';
      case 'COMPLETED': return 'completed';
      case 'CANCELLED': return 'cancelled';
      default: return 'scheduled';
    }
  }

  /**
   * Format time ago
   */
  private formatTimeAgo(dateString: string): string {
    const now = new Date();
    const date = new Date(dateString);
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
      const weeks = Math.floor(diffInSeconds / 604800);
      return `${weeks} week${weeks > 1 ? 's' : ''} ago`;
    }
  }
}

export const realTimeService = new RealTimeService();
export default realTimeService; 