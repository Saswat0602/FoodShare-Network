import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../../shared/database/prisma.service';
import { UserRole, UserType } from '@prisma/client';

@Injectable()
export class GoogleStrategy {
  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {}

  async validateGoogleToken(idToken: string) {
    // This method will be used by the auth service for ID token verification
    // The actual verification is done in the auth service using google-auth-library
    return true;
  }
}
