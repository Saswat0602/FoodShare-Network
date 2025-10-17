import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsIn, IsDateString } from 'class-validator';

export enum TimePeriod {
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  LAST_7_DAYS = '7d',
  LAST_30_DAYS = '30d',
  LAST_3_MONTHS = '3m',
  LAST_6_MONTHS = '6m',
  LAST_YEAR = '1y',
  ALL_TIME = 'all',
}

export class AdvancedAnalyticsQueryDto {
  @ApiProperty({
    enum: TimePeriod,
    default: TimePeriod.LAST_30_DAYS,
    description: 'Time period for analytics data',
  })
  @IsOptional()
  @IsString()
  @IsIn(Object.values(TimePeriod))
  period?: TimePeriod = TimePeriod.LAST_30_DAYS;

  @ApiPropertyOptional({ description: 'Custom start date (ISO format)' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Custom end date (ISO format)' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Include comparison with previous period',
  })
  @IsOptional()
  includeComparison?: boolean = true;
}

export class TimeSeriesDataPointDto {
  @ApiProperty()
  date!: string;

  @ApiProperty()
  value!: number;

  @ApiPropertyOptional()
  label?: string;

  @ApiPropertyOptional()
  metadata?: any;
}

export class ComparisonMetricDto {
  @ApiProperty()
  current!: number;

  @ApiProperty()
  previous!: number;

  @ApiProperty()
  change!: number;

  @ApiProperty()
  changePercent!: number;

  @ApiProperty()
  trend!: 'up' | 'down' | 'stable';
}

export class JumboStatsDto {
  @ApiProperty()
  label!: string;

  @ApiProperty()
  value!: number;

  @ApiProperty()
  formattedValue!: string;

  @ApiProperty()
  icon!: string;

  @ApiProperty()
  color!: string;

  @ApiPropertyOptional({ type: ComparisonMetricDto })
  comparison?: ComparisonMetricDto;

  @ApiPropertyOptional()
  subtitle?: string;

  @ApiPropertyOptional()
  trend?: 'up' | 'down' | 'stable';
}

export class DonationAnalyticsDetailDto {
  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  donationsOverTime!: TimeSeriesDataPointDto[];

  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  claimsOverTime!: TimeSeriesDataPointDto[];

  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  completionsOverTime!: TimeSeriesDataPointDto[];

  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  cancellationsOverTime!: TimeSeriesDataPointDto[];

  @ApiProperty()
  totalDonations!: ComparisonMetricDto;

  @ApiProperty()
  totalClaims!: ComparisonMetricDto;

  @ApiProperty()
  completionRate!: ComparisonMetricDto;

  @ApiProperty()
  cancellationRate!: ComparisonMetricDto;

  @ApiProperty()
  averageClaimTime!: ComparisonMetricDto;

  @ApiProperty({ type: [Object] })
  topCategories!: Array<{
    category: string;
    count: number;
    percentage: number;
    change: number;
  }>;

  @ApiProperty({ type: [Object] })
  urgencyDistribution!: Array<{
    urgency: string;
    count: number;
    percentage: number;
  }>;

  @ApiProperty({ type: [Object] })
  statusDistribution!: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
}

export class UserAnalyticsDetailDto {
  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  registrationsOverTime!: TimeSeriesDataPointDto[];

  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  activeUsersOverTime!: TimeSeriesDataPointDto[];

  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  deletedUsersOverTime!: TimeSeriesDataPointDto[];

  @ApiProperty()
  totalUsers!: ComparisonMetricDto;

  @ApiProperty()
  activeUsers!: ComparisonMetricDto;

  @ApiProperty()
  verifiedUsers!: ComparisonMetricDto;

  @ApiProperty()
  deletedUsers!: ComparisonMetricDto;

  @ApiProperty({ type: [Object] })
  usersByRole!: Array<{
    role: string;
    count: number;
    percentage: number;
    change: number;
  }>;

  @ApiProperty({ type: [Object] })
  usersByType!: Array<{
    type: string;
    count: number;
    percentage: number;
  }>;

  @ApiProperty({ type: [Object] })
  verificationStatusDistribution!: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;

  @ApiProperty({ type: [Object] })
  topCities!: Array<{
    city: string;
    state: string;
    userCount: number;
    donationCount: number;
  }>;
}

export class PlatformHealthDto {
  @ApiProperty({ type: [JumboStatsDto] })
  keyMetrics!: JumboStatsDto[];

  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  dailyActiveUsers!: TimeSeriesDataPointDto[];

  @ApiProperty({ type: [TimeSeriesDataPointDto] })
  systemLoad!: TimeSeriesDataPointDto[];

  @ApiProperty()
  averageResponseTime!: number;

  @ApiProperty()
  errorRate!: number;

  @ApiProperty()
  uptime!: number;

  @ApiProperty({ type: [Object] })
  topErrors!: Array<{
    error: string;
    count: number;
    lastOccurred: string;
  }>;
}

export class AdvancedDashboardDto {
  @ApiProperty({ type: [JumboStatsDto] })
  jumboStats!: JumboStatsDto[];

  @ApiProperty({ type: DonationAnalyticsDetailDto })
  donations!: DonationAnalyticsDetailDto;

  @ApiProperty({ type: UserAnalyticsDetailDto })
  users!: UserAnalyticsDetailDto;

  @ApiProperty({ type: PlatformHealthDto })
  platformHealth!: PlatformHealthDto;

  @ApiProperty()
  generatedAt!: string;

  @ApiProperty()
  period!: string;

  @ApiProperty()
  customDateRange?: {
    start: string;
    end: string;
  };
}
