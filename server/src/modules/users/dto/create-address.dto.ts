import { IsString, IsNumber, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAddressDto {
  @ApiProperty({ required: false, default: 'primary' })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  label?: string;

  @ApiProperty()
  @IsString()
  street!: string; 

  @ApiProperty()
  @IsString()
  city!: string; 

  @ApiProperty()
  @IsString()
  state!: string; 

  @ApiProperty()
  @IsString()
  country!: string; 

  @ApiProperty()
  @IsString()
  postalCode!: string; 

  @ApiProperty()
  @IsNumber()
  latitude!: number; 

  @ApiProperty()
  @IsNumber()
  longitude!: number; 

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  landmark?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
