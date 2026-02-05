/**
 * Server-side analytics utilities to replace complex conditional logic
 * Following best practices with object-based calculations instead of conditionals
 */

import { Prisma } from '@prisma/client';

// ===== ANALYTICS CALCULATORS =====
export interface AnalyticsCalculator<T = any, R = any> {
  calculate: (data: T) => R;
}

// ===== TIME PERIOD CALCULATOR =====
export class TimePeriodCalculator {
  private static readonly PERIOD_MAP = {
    TODAY: { days: 1, label: 'Today' },
    YESTERDAY: { days: 1, label: 'Yesterday', offset: 1 },
    LAST_7_DAYS: { days: 7, label: 'Last 7 Days' },
    LAST_30_DAYS: { days: 30, label: 'Last 30 Days' },
    LAST_90_DAYS: { days: 90, label: 'Last 90 Days' },
    THIS_MONTH: { days: 30, label: 'This Month', startOfMonth: true },
    LAST_MONTH: {
      days: 30,
      label: 'Last Month',
      startOfMonth: true,
      offset: 1,
    },
    THIS_YEAR: { days: 365, label: 'This Year', startOfYear: true },
    LAST_YEAR: { days: 365, label: 'Last Year', startOfYear: true, offset: 1 },
  } as const;

  static calculateDateRange(
    period: string,
    startDate?: string,
    endDate?: string,
  ): { start: Date; end: Date } {
    // Custom date range
    if (startDate && endDate) {
      return {
        start: new Date(startDate),
        end: new Date(endDate),
      };
    }

    // Predefined period
    const periodConfig =
      this.PERIOD_MAP[period as keyof typeof this.PERIOD_MAP];
    if (!periodConfig) {
      throw new Error(`Invalid period: ${period}`);
    }

    const now = new Date();
    const end = new Date(now);
    const start = new Date(now);

    // Apply offset if specified
    if ('offset' in periodConfig && periodConfig.offset) {
      end.setDate(end.getDate() - periodConfig.offset);
      start.setDate(start.getDate() - periodConfig.offset);
    }

    // Set start date based on period type
    if ('startOfMonth' in periodConfig && periodConfig.startOfMonth) {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
    } else if ('startOfYear' in periodConfig && periodConfig.startOfYear) {
      start.setMonth(0, 1);
      start.setHours(0, 0, 0, 0);
    } else {
      start.setDate(start.getDate() - periodConfig.days + 1);
      start.setHours(0, 0, 0, 0);
    }

    // Set end date
    end.setHours(23, 59, 59, 999);

    return { start, end };
  }

  static getComparisonDateRange(currentRange: { start: Date; end: Date }): {
    start: Date;
    end: Date;
  } {
    const duration = currentRange.end.getTime() - currentRange.start.getTime();

    return {
      start: new Date(currentRange.start.getTime() - duration),
      end: new Date(currentRange.end.getTime() - duration),
    };
  }
}

// ===== STATISTICS CALCULATOR =====
export class StatisticsCalculator {
  static calculateComparison(
    current: number,
    previous: number,
  ): {
    change: number;
    changePercentage: number;
    trend: 'up' | 'down' | 'stable';
  } {
    const change = current - previous;
    const changePercentage = previous === 0 ? 0 : (change / previous) * 100;

    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (changePercentage > 5) trend = 'up';
    else if (changePercentage < -5) trend = 'down';

    return {
      change,
      changePercentage: Math.round(changePercentage * 100) / 100,
      trend,
    };
  }

  static calculateGrowthRate(current: number, previous: number): number {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100 * 100) / 100;
  }

  static calculateAverage(values: number[]): number {
    if (values.length === 0) return 0;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
  }

  static calculateMedian(values: number[]): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  static calculatePercentile(values: number[], percentile: number): number {
    if (values.length === 0) return 0;
    const sorted = [...values].sort((a, b) => a - b);
    const index = Math.ceil((percentile / 100) * sorted.length) - 1;
    return sorted[Math.max(0, index)];
  }
}

// ===== IMPACT CALCULATOR =====
export class ImpactCalculator {
  private static readonly IMPACT_FACTORS = {
    FOOD_WASTE_REDUCTION: 0.8, // 80% of donated food is saved from waste
    CARBON_PER_KG_FOOD: 2.5, // kg CO2 per kg of food waste
    MONEY_SAVED_PER_KG: 3.0, // $3 saved per kg of food
    PEOPLE_FED_PER_KG: 2.5, // 2.5 people fed per kg of food
  } as const;

  static calculateFoodSaved(quantity: number): number {
    return quantity * this.IMPACT_FACTORS.FOOD_WASTE_REDUCTION;
  }

  static calculateCO2Reduced(quantity: number): number {
    return (
      this.calculateFoodSaved(quantity) * this.IMPACT_FACTORS.CARBON_PER_KG_FOOD
    );
  }

  static calculateMoneySaved(quantity: number): number {
    return (
      this.calculateFoodSaved(quantity) * this.IMPACT_FACTORS.MONEY_SAVED_PER_KG
    );
  }

  static calculatePeopleHelped(quantity: number): number {
    return (
      this.calculateFoodSaved(quantity) * this.IMPACT_FACTORS.PEOPLE_FED_PER_KG
    );
  }

  static calculateTotalImpact(donations: Array<{ quantity: number }>): {
    foodSaved: number;
    co2Reduced: number;
    moneySaved: number;
    peopleHelped: number;
  } {
    const totalQuantity = donations.reduce(
      (sum, donation) => sum + donation.quantity,
      0,
    );

    return {
      foodSaved: this.calculateFoodSaved(totalQuantity),
      co2Reduced: this.calculateCO2Reduced(totalQuantity),
      moneySaved: this.calculateMoneySaved(totalQuantity),
      peopleHelped: this.calculatePeopleHelped(totalQuantity),
    };
  }
}

// ===== RATING CALCULATOR =====
export class RatingCalculator {
  static calculateAverageRating(ratings: Array<{ rating: number }>): number {
    if (ratings.length === 0) return 0;
    const sum = ratings.reduce((total, rating) => total + rating.rating, 0);
    return Math.round((sum / ratings.length) * 100) / 100;
  }

  static calculateRatingDistribution(ratings: Array<{ rating: number }>): {
    [key: number]: number;
  } {
    const distribution: { [key: number]: number } = {};

    for (let i = 1; i <= 5; i++) {
      distribution[i] = ratings.filter((r) => r.rating === i).length;
    }

    return distribution;
  }

  static calculateRatingTrend(
    ratings: Array<{ rating: number; createdAt: Date }>,
  ): {
    trend: 'improving' | 'declining' | 'stable';
    change: number;
  } {
    if (ratings.length < 2) {
      return { trend: 'stable', change: 0 };
    }

    const sorted = ratings.sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
    );
    const firstHalf = sorted.slice(0, Math.floor(sorted.length / 2));
    const secondHalf = sorted.slice(Math.floor(sorted.length / 2));

    const firstHalfAvg = this.calculateAverageRating(firstHalf);
    const secondHalfAvg = this.calculateAverageRating(secondHalf);

    const change = secondHalfAvg - firstHalfAvg;
    let trend: 'improving' | 'declining' | 'stable' = 'stable';

    if (change > 0.2) trend = 'improving';
    else if (change < -0.2) trend = 'declining';

    return { trend, change: Math.round(change * 100) / 100 };
  }
}

// ===== ENGAGEMENT CALCULATOR =====
export class EngagementCalculator {
  static calculateEngagementScore(metrics: {
    donations: number;
    claims: number;
    ratings: number;
    volunteerHours: number;
    daysActive: number;
  }): number {
    const weights = {
      donations: 0.3,
      claims: 0.25,
      ratings: 0.2,
      volunteerHours: 0.15,
      daysActive: 0.1,
    };

    const normalizedMetrics = {
      donations: Math.min(metrics.donations / 10, 1), // Max 10 donations
      claims: Math.min(metrics.claims / 20, 1), // Max 20 claims
      ratings: Math.min(metrics.ratings / 50, 1), // Max 50 ratings
      volunteerHours: Math.min(metrics.volunteerHours / 100, 1), // Max 100 hours
      daysActive: Math.min(metrics.daysActive / 365, 1), // Max 365 days
    };

    return Math.round(
      (normalizedMetrics.donations * weights.donations +
        normalizedMetrics.claims * weights.claims +
        normalizedMetrics.ratings * weights.ratings +
        normalizedMetrics.volunteerHours * weights.volunteerHours +
        normalizedMetrics.daysActive * weights.daysActive) *
        100,
    );
  }

  static calculateRetentionRate(
    newUsers: number,
    returningUsers: number,
    totalUsers: number,
  ): number {
    if (totalUsers === 0) return 0;
    return Math.round((returningUsers / totalUsers) * 100 * 100) / 100;
  }

  static calculateChurnRate(
    activeUsers: number,
    inactiveUsers: number,
    totalUsers: number,
  ): number {
    if (totalUsers === 0) return 0;
    return Math.round((inactiveUsers / totalUsers) * 100 * 100) / 100;
  }
}

// ===== GEOGRAPHIC CALCULATOR =====
export class GeographicCalculator {
  static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  static groupByLocation<T extends { latitude: number; longitude: number }>(
    items: T[],
    radiusKm: number = 10,
  ): Array<{
    center: { lat: number; lng: number };
    items: T[];
    count: number;
  }> {
    const clusters: Array<{
      center: { lat: number; lng: number };
      items: T[];
    }> = [];

    for (const item of items) {
      let addedToCluster = false;

      for (const cluster of clusters) {
        const distance = this.calculateDistance(
          item.latitude,
          item.longitude,
          cluster.center.lat,
          cluster.center.lng,
        );

        if (distance <= radiusKm) {
          cluster.items.push(item);
          // Update cluster center
          cluster.center.lat =
            cluster.items.reduce((sum, i) => sum + i.latitude, 0) /
            cluster.items.length;
          cluster.center.lng =
            cluster.items.reduce((sum, i) => sum + i.longitude, 0) /
            cluster.items.length;
          addedToCluster = true;
          break;
        }
      }

      if (!addedToCluster) {
        clusters.push({
          center: { lat: item.latitude, lng: item.longitude },
          items: [item],
        });
      }
    }

    return clusters.map((cluster) => ({
      center: cluster.center,
      items: cluster.items,
      count: cluster.items.length,
    }));
  }
}

// ===== TIME SERIES CALCULATOR =====
export class TimeSeriesCalculator {
  static generateTimeSeries(
    data: Array<{ date: Date; value: number }>,
    period: 'daily' | 'weekly' | 'monthly' = 'daily',
  ): Array<{ date: string; value: number }> {
    const grouped = this.groupByPeriod(data, period);

    return Object.entries(grouped)
      .map(([date, values]) => ({
        date,
        value: values.reduce((sum, item) => sum + item.value, 0),
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  private static groupByPeriod(
    data: Array<{ date: Date; value: number }>,
    period: 'daily' | 'weekly' | 'monthly',
  ): { [key: string]: Array<{ date: Date; value: number }> } {
    const grouped: { [key: string]: Array<{ date: Date; value: number }> } = {};

    for (const item of data) {
      let key: string;

      switch (period) {
        case 'daily':
          key = item.date.toISOString().split('T')[0];
          break;
        case 'weekly':
          const weekStart = new Date(item.date);
          weekStart.setDate(item.date.getDate() - item.date.getDay());
          key = weekStart.toISOString().split('T')[0];
          break;
        case 'monthly':
          key = item.date.toISOString().slice(0, 7);
          break;
      }

      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(item);
    }

    return grouped;
  }

  static calculateTrend(data: Array<{ date: string; value: number }>): {
    trend: 'increasing' | 'decreasing' | 'stable';
    slope: number;
    rSquared: number;
  } {
    if (data.length < 2) {
      return { trend: 'stable', slope: 0, rSquared: 0 };
    }

    const n = data.length;
    const x = data.map((_, index) => index);
    const y = data.map((item) => item.value);

    const sumX = x.reduce((sum, val) => sum + val, 0);
    const sumY = y.reduce((sum, val) => sum + val, 0);
    const sumXY = x.reduce((sum, val, index) => sum + val * y[index], 0);
    const sumXX = x.reduce((sum, val) => sum + val * val, 0);
    const sumYY = y.reduce((sum, val) => sum + val * val, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;

    // Calculate R-squared
    const yMean = sumY / n;
    const ssRes = y.reduce((sum, val, index) => {
      const predicted = slope * x[index] + intercept;
      return sum + Math.pow(val - predicted, 2);
    }, 0);
    const ssTot = y.reduce((sum, val) => sum + Math.pow(val - yMean, 2), 0);
    const rSquared = 1 - ssRes / ssTot;

    let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
    if (slope > 0.1) trend = 'increasing';
    else if (slope < -0.1) trend = 'decreasing';

    return {
      trend,
      slope: Math.round(slope * 1000) / 1000,
      rSquared: Math.round(rSquared * 1000) / 1000,
    };
  }
}
