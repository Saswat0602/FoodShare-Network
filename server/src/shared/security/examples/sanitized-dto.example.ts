import { IsString, IsEmail, IsOptional, IsUrl } from 'class-validator';
import {
  Sanitize,
  StripHtml,
  SanitizeHtml,
  SanitizeEmail,
  SanitizeUrl,
  SanitizeFilename,
} from '../decorators/sanitize.decorator';

/**
 * Example DTO showing how to use sanitization decorators
 * Apply these decorators to your DTOs for automatic sanitization
 */
export class ExampleSanitizedDto {
  /**
   * Basic sanitization - removes XSS vectors
   */
  @IsString()
  @Sanitize()
  title!: string;

  /**
   * Strip all HTML - for plain text fields
   */
  @IsString()
  @StripHtml()
  description!: string;

  /**
   * Sanitize HTML - allows safe tags only
   */
  @IsString()
  @IsOptional()
  @SanitizeHtml()
  richTextContent?: string;

  /**
   * Email sanitization
   */
  @IsEmail()
  @SanitizeEmail()
  email!: string;

  /**
   * URL sanitization
   */
  @IsUrl()
  @IsOptional()
  @SanitizeUrl()
  website?: string;

  /**
   * Filename sanitization (prevents path traversal)
   */
  @IsString()
  @IsOptional()
  @SanitizeFilename()
  filename?: string;
}

/**
 * Real-world example: User Registration DTO with sanitization
 */
export class SecureRegisterDto {
  @IsEmail()
  @SanitizeEmail()
  email!: string;

  @IsString()
  @Sanitize()
  firstName!: string;

  @IsString()
  @Sanitize()
  lastName!: string;

  @IsString()
  @IsOptional()
  @StripHtml() // Bio should be plain text
  bio?: string;

  @IsString()
  @IsOptional()
  @Sanitize()
  organizationName?: string;
}

/**
 * Real-world example: Create Donation DTO with sanitization
 */
export class SecureCreateDonationDto {
  @IsString()
  @Sanitize()
  title!: string;

  @IsString()
  @StripHtml() // Description should be plain text
  description!: string;

  @IsString()
  @IsOptional()
  @Sanitize()
  pickupInstructions?: string;

  @IsString()
  @IsOptional()
  @StripHtml()
  specialRequirements?: string;
}

