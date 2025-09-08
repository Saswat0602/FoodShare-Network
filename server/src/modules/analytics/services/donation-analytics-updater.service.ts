import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../shared/database/prisma.service';

@Injectable()
export class DonationAnalyticsUpdaterService {
  constructor(private prisma: PrismaService) {}

  /**
   * Update donation analytics when a donation is created
   */
  async updateOnDonationCreated() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.donationAnalytics.upsert({
      where: { date: today },
      update: {
        totalDonations: { increment: 1 },
        updatedAt: new Date(),
      },
      create: {
        date: today,
        totalDonations: 1,
        totalClaims: 0,
        totalCompletions: 0,
        totalExpired: 0,
        totalCancelled: 0,
        averageRating: 0,
        totalRatings: 0,
        activeUsers: 0,
        newUsers: 0,
        returningUsers: 0,
        topCities: {},
        topStates: {},
        categoryBreakdown: {},
      },
    });
  }

  /**
   * Update donation analytics when a claim is created
   */
  async updateOnClaimCreated() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.donationAnalytics.upsert({
      where: { date: today },
      update: {
        totalClaims: { increment: 1 },
        updatedAt: new Date(),
      },
      create: {
        date: today,
        totalDonations: 0,
        totalClaims: 1,
        totalCompletions: 0,
        totalExpired: 0,
        totalCancelled: 0,
        averageRating: 0,
        totalRatings: 0,
        activeUsers: 0,
        newUsers: 0,
        returningUsers: 0,
        topCities: {},
        topStates: {},
        categoryBreakdown: {},
      },
    });
  }

  /**
   * Update donation analytics when a claim is completed
   */
  async updateOnClaimCompleted() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.donationAnalytics.upsert({
      where: { date: today },
      update: {
        totalCompletions: { increment: 1 },
        updatedAt: new Date(),
      },
      create: {
        date: today,
        totalDonations: 0,
        totalClaims: 0,
        totalCompletions: 1,
        totalExpired: 0,
        totalCancelled: 0,
        averageRating: 0,
        totalRatings: 0,
        activeUsers: 0,
        newUsers: 0,
        returningUsers: 0,
        topCities: {},
        topStates: {},
        categoryBreakdown: {},
      },
    });
  }

  /**
   * Update donation analytics when a donation is cancelled
   */
  async updateOnDonationCancelled() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.donationAnalytics.upsert({
      where: { date: today },
      update: {
        totalCancelled: { increment: 1 },
        updatedAt: new Date(),
      },
      create: {
        date: today,
        totalDonations: 0,
        totalClaims: 0,
        totalCompletions: 0,
        totalExpired: 0,
        totalCancelled: 1,
        averageRating: 0,
        totalRatings: 0,
        activeUsers: 0,
        newUsers: 0,
        returningUsers: 0,
        topCities: {},
        topStates: {},
        categoryBreakdown: {},
      },
    });
  }

  /**
   * Update donation analytics when a donation expires
   */
  async updateOnDonationExpired() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.donationAnalytics.upsert({
      where: { date: today },
      update: {
        totalExpired: { increment: 1 },
        updatedAt: new Date(),
      },
      create: {
        date: today,
        totalDonations: 0,
        totalClaims: 0,
        totalCompletions: 0,
        totalExpired: 1,
        totalCancelled: 0,
        averageRating: 0,
        totalRatings: 0,
        activeUsers: 0,
        newUsers: 0,
        returningUsers: 0,
        topCities: {},
        topStates: {},
        categoryBreakdown: {},
      },
    });
  }

  /**
   * Update user analytics when a user makes a donation
   */
  async updateUserAnalyticsOnDonation(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.userAnalytics.upsert({
      where: { 
        userId_date: { 
          userId, 
          date: today 
        } 
      },
      update: {
        donationCount: { increment: 1 },
        totalDonations: { increment: 1 },
      },
      create: {
        userId,
        date: today,
        loginCount: 0,
        donationCount: 1,
        claimCount: 0,
        ratingCount: 0,
        sessionDuration: 0,
        pageViews: 0,
        apiCalls: 0,
        totalDonations: 1,
        totalClaims: 0,
        totalVolunteerHours: 0,
        carbonSaved: 0,
      },
    });
  }

  /**
   * Update user analytics when a user makes a claim
   */
  async updateUserAnalyticsOnClaim(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    await this.prisma.userAnalytics.upsert({
      where: { 
        userId_date: { 
          userId, 
          date: today 
        } 
      },
      update: {
        claimCount: { increment: 1 },
        totalClaims: { increment: 1 },
      },
      create: {
        userId,
        date: today,
        loginCount: 0,
        donationCount: 0,
        claimCount: 1,
        ratingCount: 0,
        sessionDuration: 0,
        pageViews: 0,
        apiCalls: 0,
        totalDonations: 0,
        totalClaims: 1,
        totalVolunteerHours: 0,
        carbonSaved: 0,
      },
    });
  }
}
