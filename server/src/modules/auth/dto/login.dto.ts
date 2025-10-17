import { IsEmail, IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email!: string; 

  @ApiProperty({ example: 'password123' })
  @IsString()
  password!: string; 

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  deviceInfo?: {
    deviceId?: string;
    platform?: string;
    version?: string;
  };
}
