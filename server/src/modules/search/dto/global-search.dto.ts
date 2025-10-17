import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class GlobalSearchDto {
  @ApiProperty({ description: 'Search query', required: true })
  @IsString()
  query!: string;

  @ApiProperty({
    description: 'Entity types to search',
    isArray: true,
    enum: ['donations', 'users', 'claims'],
    required: false,
    default: ['donations', 'users', 'claims'],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(['donations', 'users', 'claims'], { each: true })
  types?: string[];

  @ApiProperty({ description: 'Page number', required: false, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @ApiProperty({ description: 'Items per page', required: false, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;

  @ApiProperty({
    description: 'Latitude for location-based search',
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitude?: number;

  @ApiProperty({
    description: 'Longitude for location-based search',
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitude?: number;

  @ApiProperty({
    description: 'Search radius in kilometers',
    required: false,
    default: 50,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  radius?: number;
}
