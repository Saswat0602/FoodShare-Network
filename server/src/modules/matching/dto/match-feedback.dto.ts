import {
  IsNumber,
  IsOptional,
  IsBoolean,
  IsString,
  Min,
  Max,
  IsArray,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class MatchFeedbackDto {
  @ApiProperty({ description: 'Rating (1-5)', minimum: 1, maximum: 5 })
  @IsNumber()
  @Min(1)
  @Max(5)
  rating!: number; 

  @ApiProperty({ description: 'Feedback comment', required: false })
  @IsOptional()
  @IsString()
  feedback?: string;

  @ApiProperty({ description: 'Feedback categories', required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @ApiProperty({
    description: 'Whether the match was helpful',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  helpful?: boolean;

  @ApiProperty({
    description: 'Whether user would claim again',
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  wouldClaimAgain?: boolean;

  @ApiProperty({ description: 'Suggestions for improvement', required: false })
  @IsOptional()
  @IsString()
  suggestions?: string;

  @ApiProperty({ description: 'Whether the match was helpful' })
  @IsBoolean()
  wasHelpful!: boolean; 

  @ApiProperty({ description: 'Feedback comment', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}
