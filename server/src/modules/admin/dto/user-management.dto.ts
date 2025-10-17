import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole, UserType, VerificationStatus } from '@prisma/client';
import {
  IsOptional,
  IsBoolean,
  IsString,
  IsEnum,
  IsNumber,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UserManagementQueryDto {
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

  @ApiPropertyOptional({ enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiPropertyOptional({ enum: UserType })
  @IsOptional()
  @IsEnum(UserType)
  userType?: UserType;

  @ApiPropertyOptional({ enum: VerificationStatus })
  @IsOptional()
  @IsEnum(VerificationStatus)
  verificationStatus?: VerificationStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}

export class UpdateUserStatusDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  @ApiPropertyOptional({ enum: VerificationStatus })
  @IsOptional()
  @IsEnum(VerificationStatus)
  verificationStatus?: VerificationStatus;

  @ApiPropertyOptional({ enum: UserRole })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  [key: string]: any; // Add index signature for JSON compatibility
}

export class AdminUserDto {
  @ApiProperty()
  id!: string; 

  @ApiProperty()
  email!: string; 

  @ApiProperty({ enum: UserRole })
  role!: UserRole; 

  @ApiProperty({ enum: UserType })
  userType!: UserType; 

  @ApiProperty()
  isActive!: boolean; 

  @ApiProperty()
  isVerified!: boolean; 

  @ApiProperty({ enum: VerificationStatus })
  verificationStatus!: VerificationStatus; 

  @ApiPropertyOptional()
  profile?: {
    firstName: string;
    lastName: string;
    organizationName?: string;
  };

  @ApiProperty()
  createdAt!: Date; 

  @ApiPropertyOptional()
  lastLoginAt?: Date;

  @ApiProperty()
  totalDonations!: number; 

  @ApiProperty()
  totalClaims!: number; 

  @ApiProperty()
  impactScore!: number; 
}

export class UserManagementResponseDto {
  @ApiProperty({ type: [AdminUserDto] })
  users!: AdminUserDto[]; 

  @ApiProperty()
  total!: number; 

  @ApiProperty()
  page!: number; 

  @ApiProperty()
  limit!: number; 

  @ApiProperty()
  totalPages!: number; 
}
