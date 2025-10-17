import { IsString, IsOptional, IsIn } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVerificationDocumentDto {
  @ApiProperty({
    description: 'Type of document',
    enum: [
      'business_license',
      'charity_registration',
      'id_proof',
      'address_proof',
      'organization_certificate',
    ],
    example: 'business_license',
  })
  @IsString()
  @IsIn([
    'business_license',
    'charity_registration',
    'id_proof',
    'address_proof',
    'organization_certificate',
  ])
  documentType!: string;

  @ApiProperty({ description: 'URL to the uploaded document' })
  @IsString()
  documentUrl!: string; 

  @ApiProperty({ description: 'Document number or reference', required: false })
  @IsOptional()
  @IsString()
  documentNumber?: string;
}
