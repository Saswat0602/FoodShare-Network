import { IsEmail, IsString, IsOptional, IsArray, IsEnum } from 'class-validator';
import { EmailType } from '../interfaces/mail.interface';

export class SendEmailDto {
  @IsEmail({}, { each: true })
  to!: string | string[]; 

  @IsString()
  subject!: string; 

  @IsEnum(EmailType)
  @IsOptional()
  template?: EmailType;

  @IsOptional()
  context?: Record<string, any>;

  @IsEmail({}, { each: true })
  @IsOptional()
  cc?: string | string[];

  @IsEmail({}, { each: true })
  @IsOptional()
  bcc?: string | string[];

  @IsArray()
  @IsOptional()
  attachments?: any[];
}

export class SendWelcomeEmailDto {
  @IsEmail()
  email!: string; 

  @IsString()
  firstName!: string; 

  @IsString()
  verificationToken!: string; 
}

export class SendPasswordResetDto {
  @IsEmail()
  email!: string; 

  @IsString()
  firstName!: string; 

  @IsString()
  resetToken!: string; 
}

export class SendDonationEmailDto {
  @IsEmail()
  donorEmail!: string; 

  @IsString()
  donorName!: string; 

  @IsString()
  donationTitle!: string; 

  @IsString()
  donationId!: string; 

  @IsOptional()
  claimantName?: string;

  @IsOptional()
  scheduledTime?: string;
}

