import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsBoolean,
  IsArray,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AdminDonationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  urgency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  donorId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  includeClaimed?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  includeExpired?: boolean;
}

export class AdminClaimQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  claimantId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  donationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  endDate?: string;
}

export class AdminRatingQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 10;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  minScore?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  maxScore?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  flaggedOnly?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fromUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  toUserId?: string;
}

export class SoftDeleteUserDto {
  @ApiProperty()
  @IsString()
  reason!: string; // Definite assignment - will be set by class-validator

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyUser?: boolean = true;
}

export class RecoverUserDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recoveryReason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  notifyUser?: boolean = true;
}

export class BulkActionDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  ids!: string[];

  @ApiProperty()
  @IsString()
  action!:
    | 'delete'
    | 'recover'
    | 'activate'
    | 'deactivate'
    | 'verify'
    | 'unverify';

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}

export class AdminDonationDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  title!: string;

  @ApiProperty()
  description!: string;

  @ApiProperty()
  category!: string;

  @ApiProperty()
  urgency!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  quantity!: number;

  @ApiProperty()
  unit!: string;

  @ApiPropertyOptional()
  expiryDate?: Date;

  @ApiProperty()
  donor!: {
    id: string;
    name: string;
    email: string;
    isVerified: boolean;
  };

  @ApiProperty()
  address!: {
    street: string;
    city: string;
    state: string;
  };

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  claimsCount!: number;

  @ApiProperty()
  viewsCount!: number;

  @ApiPropertyOptional()
  claimedAt?: Date;

  @ApiPropertyOptional()
  claimedBy?: {
    id: string;
    name: string;
    email: string;
  };
}

export class AdminClaimDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  status!: string;

  @ApiProperty()
  claimant!: {
    id: string;
    name: string;
    email: string;
    isVerified: boolean;
  };

  @ApiProperty()
  donation!: {
    id: string;
    title: string;
    category: string;
    quantity: number;
    unit: string;
  };

  @ApiProperty()
  donor!: {
    id: string;
    name: string;
    email: string;
  };

  @ApiProperty()
  createdAt!: Date;

  @ApiPropertyOptional()
  scheduledPickupTime?: Date;

  @ApiPropertyOptional()
  completedAt?: Date;

  @ApiPropertyOptional()
  notes?: string;

  @ApiPropertyOptional()
  pickupLocation?: string;
}

export class AdminRatingDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  type!: string; 

  @ApiProperty()
  score!: number; 

  @ApiPropertyOptional()
  comment?: string;

  @ApiProperty()
  fromUser!: {
    id: string;
    name: string;
    email: string;
  };

  @ApiProperty()
  toUser!: {
    id: string;
    name: string;
    email: string;
  };

  @ApiProperty()
  createdAt!: Date;

  @ApiProperty()
  isFlagged!: boolean; 

  @ApiPropertyOptional()
  flagReason?: string;

  @ApiPropertyOptional()
  relatedDonationId?: string;

  @ApiPropertyOptional()
  relatedClaimId?: string;
}

export class DeletedUserDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  email!: string; 

  @ApiProperty()
  role!: string; 

  @ApiProperty()
  userType!: string; 

  @ApiProperty()
  profile?: {
    firstName: string;
    lastName: string;
    organizationName?: string;
  };

  @ApiProperty()
  deletedAt!: Date; 

  @ApiProperty()
  deletedBy!: string; 

  @ApiProperty()
  deletionReason?: string;

  @ApiProperty()
  originalCreatedAt!: Date; 

  @ApiProperty()
  daysSinceCreation!: number; 

  @ApiProperty()
  daysSinceDeletion!: number; 

  @ApiProperty()
  totalDonations!: number; 

  @ApiProperty()
  totalClaims!: number; 

  @ApiProperty()
  canRecover!: boolean; 
}

export class AdminStatsOverviewDto {
  @ApiProperty()
  totalUsers!: number; 

  @ApiProperty()
  activeUsers!: number; 

  @ApiProperty()
  deletedUsers!: number; 

  @ApiProperty()
  totalDonations!: number; 

  @ApiProperty()
  activeDonations!: number; 

  @ApiProperty()
  completedDonations!: number; 

  @ApiProperty()
  totalClaims!: number; 

  @ApiProperty()
  pendingClaims!: number; 

  @ApiProperty()
  completedClaims!: number; 

  @ApiProperty()
  totalRatings!: number; 

  @ApiProperty()
  flaggedRatings!: number; 

  @ApiProperty()
  averageRating!: number; 

  @ApiProperty()
  pendingReports!: number; 

  @ApiProperty()
  pendingVerifications!: number; 
}
