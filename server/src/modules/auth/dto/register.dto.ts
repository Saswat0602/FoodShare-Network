import {
  IsEmail,
  IsString,
  IsEnum,
  IsObject,
  MinLength,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { UserRole, UserType } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email!: string; 

  @ApiProperty({ example: 'password123', minLength: 6 })
  @IsString()
  @MinLength(6)
  password!: string; 

  @ApiProperty({ enum: UserRole })
  @IsEnum(UserRole)
  role!: UserRole; 

  @ApiProperty({ enum: UserType })
  @IsEnum(UserType)
  userType!: UserType; 

  @ApiProperty({ example: '+1234567890', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty()
  @IsObject()
  profile!: {
    firstName: string;
    lastName: string;
    displayName?: string;
    organizationName?: string;
    organizationLicense?: string;
    contactPerson?: string;
    contactPhone?: string;
    contactEmail?: string;
  };

  @ApiProperty()
  @IsObject()
  address!: {
    type?: string;
    label?: string;
    street: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    latitude: number;
    longitude: number;
    landmark?: string;
    instructions?: string;
    isDefault?: boolean;
  };
}
