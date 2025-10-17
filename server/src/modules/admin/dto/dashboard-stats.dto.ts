import { ApiProperty } from '@nestjs/swagger';

export class ImpactMetricsDto {
  @ApiProperty()
  foodSaved!: number; 

  @ApiProperty()
  co2Reduced!: number; 

  @ApiProperty()
  peopleHelped!: number; 
}

export class DashboardStatsDto {
  @ApiProperty()
  totalUsers!: number; 

  @ApiProperty()
  totalDonations!: number; 

  @ApiProperty()
  totalClaims!: number; 

  @ApiProperty()
  totalVolunteers!: number; 

  @ApiProperty()
  activeDonations!: number; 

  @ApiProperty()
  completedPickups!: number; 

  @ApiProperty()
  pendingVerifications!: number; 

  @ApiProperty({ type: ImpactMetricsDto })
  impactMetrics!: ImpactMetricsDto; 
}
