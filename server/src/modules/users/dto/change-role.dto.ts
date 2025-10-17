import { IsEnum, IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';

export class ChangeRoleDto {
  @ApiProperty({
    enum: UserRole,
    description: 'New role for the user',
    example: 'BOTH',
  })
  @IsEnum(UserRole)
  newRole!: UserRole; 

  @ApiPropertyOptional({
    description: 'Reason for role change',
    example: 'Want to both donate and receive food',
  })
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional({
    description: 'Whether to update profile capabilities based on new role',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  updateCapabilities?: boolean = true;
}
