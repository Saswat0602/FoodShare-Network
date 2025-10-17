import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsIn } from 'class-validator';

export class AnalyticsQueryDto {
  @ApiProperty({
    required: false,
    enum: ['7d', '30d', '90d', '1y'],
    default: '30d',
  })
  @IsOptional()
  @IsString()
  @IsIn(['7d', '30d', '90d', '1y'])
  period?: string = '30d';
}

export class UserGrowthDto {
  @ApiProperty()
  date!: string; 

  @ApiProperty()
  total!: number; 

  @ApiProperty()
  new!: number; 
}

export class UsersByRoleDto {
  @ApiProperty()
  role!: string; 

  @ApiProperty()
  count!: number; 

  @ApiProperty()
  percentage!: number; 
}

export class UsersByTypeDto {
  @ApiProperty()
  type!: string; 

  @ApiProperty()
  count!: number; 
}

export class ActiveUsersDto {
  @ApiProperty()
  date!: string; 

  @ApiProperty()
  active!: number; 
}

export class UserAnalyticsDto {
  @ApiProperty({ type: [UserGrowthDto] })
  userGrowth!: UserGrowthDto[]; 

  @ApiProperty({ type: [UsersByRoleDto] })
  usersByRole!: UsersByRoleDto[]; 

  @ApiProperty({ type: [UsersByTypeDto] })
  usersByType!: UsersByTypeDto[]; 

  @ApiProperty({ type: [ActiveUsersDto] })
  activeUsers!: ActiveUsersDto[]; 
}

export class DonationStatsDto {
  @ApiProperty()
  date!: string; 

  @ApiProperty()
  donations!: number; 

  @ApiProperty()
  claims!: number; 

  @ApiProperty()
  completed!: number; 
}

export class DonationsByCategoryDto {
  @ApiProperty()
  category!: string; 

  @ApiProperty()
  count!: number; 

  @ApiProperty()
  percentage!: number; 
}

export class DonationsByUrgencyDto {
  @ApiProperty()
  urgency!: string; 

  @ApiProperty()
  count!: number; 
}

export class DonationAnalyticsDto {
  @ApiProperty({ type: [DonationStatsDto] })
  donationStats!: DonationStatsDto[]; 

  @ApiProperty({ type: [DonationsByCategoryDto] })
  donationsByCategory!: DonationsByCategoryDto[]; 

  @ApiProperty({ type: [DonationsByUrgencyDto] })
  donationsByUrgency!: DonationsByUrgencyDto[]; 

  @ApiProperty()
  averagePickupTime!: number; 

  @ApiProperty()
  completionRate!: number; 
}

export class GeographicLocationDto {
  @ApiProperty()
  city!: string; 

  @ApiProperty()
  state!: string; 

  @ApiProperty()
  count!: number; 

  @ApiProperty()
  lat!: number; 

  @ApiProperty()
  lng!: number; 
}

export class TopDonatingAreaDto {
  @ApiProperty()
  area!: string; 

  @ApiProperty()
  donations!: number; 

  @ApiProperty()
  claims!: number; 
}

export class GeographicAnalyticsDto {
  @ApiProperty({ type: [GeographicLocationDto] })
  donationsByLocation!: GeographicLocationDto[]; 

  @ApiProperty({ type: [TopDonatingAreaDto] })
  topDonatingAreas!: TopDonatingAreaDto[]; 
}
