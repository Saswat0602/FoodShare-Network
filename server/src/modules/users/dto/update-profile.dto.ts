import {
  IsOptional,
  IsObject,
  IsString,
  IsNumber,
  IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  profile?: {
    firstName?: string;
    lastName?: string;
    displayName?: string;
    avatar?: string;
    bio?: string;
    organizationName?: string;
    organizationLicense?: string;
    taxId?: string;
    website?: string;
    contactPerson?: string;
    contactPhone?: string;
    contactEmail?: string;
    serviceRadius?: number;
    operatingHours?: any;
    specializations?: string[];

    // User Preferences & Capabilities
    canReceiveDonations?: boolean;
    canMakeDonations?: boolean;
    canVolunteer?: boolean;
    preferredDonationTypes?: string[];
    maxPickupDistance?: number;
    vehicleType?: string;
    availabilitySchedule?: any;
  };

  @ApiProperty({ required: false, type: [Object] })
  @IsOptional()
  @IsArray()
  addresses?: Array<{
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
  }>;
}
