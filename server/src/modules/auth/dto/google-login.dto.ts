import { IsString, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GoogleLoginDto {
  @ApiProperty({
    description: 'Google ID token from client-side authentication',
    example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjFlOWdkazcifQ...',
  })
  @IsString()
  idToken!: string; 

  @ApiProperty({
    description: 'Google access token',
    example: 'ya29.a0AfH6SMC...',
    required: false,
  })
  @IsOptional()
  @IsString()
  accessToken?: string;

  @ApiProperty({
    description: 'Device information for tracking',
    required: false,
  })
  @IsOptional()
  @IsObject()
  deviceInfo?: {
    deviceId?: string;
    platform?: string;
    version?: string;
  };
}

export class GoogleAuthResponseDto {
  @ApiProperty()
  user!: any; 

  @ApiProperty()
  tokens!: {
    accessToken: string;
    refreshToken: string;
  };

  @ApiProperty()
  isNewUser!: boolean; 
}
