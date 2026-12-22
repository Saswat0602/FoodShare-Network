import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { PrismaService } from '../../shared/database/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { GoogleLoginDto } from './dto/google-login.dto';
import { UserRole, UserType } from '@prisma/client';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.googleClient = new OAuth2Client(
      this.configService.get('GOOGLE_CLIENT_ID'),
    );
  }

  async register(registerDto: RegisterDto) {
    const { email, password, role, userType, phone, profile, address } =
      registerDto;

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user with profile and address
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role,
        userType,
        phone,
        profile: {
          create: profile,
        },
        addresses: {
          create: address,
        },
      },
      include: {
        profile: true,
        addresses: true,
      },
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id);

    return {
      user: this.excludePassword(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(loginDto: LoginDto) {
    const { email, password, deviceInfo } = loginDto;

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        addresses: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user has password (not OAuth-only user)
    if (!user.password) {
      throw new UnauthorizedException(
        'This account requires OAuth authentication',
      );
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate tokens
    const tokens = await this.generateTokens(user.id, deviceInfo);

    // Update last login
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      user: this.excludePassword(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async googleLogin(googleLoginDto: GoogleLoginDto) {
    const { idToken, accessToken, deviceInfo } = googleLoginDto;

    try {
      // Verify Google ID token
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: this.configService.get('GOOGLE_CLIENT_ID'),
      });

      const payload = ticket.getPayload();
      if (!payload) {
        throw new UnauthorizedException('Invalid Google token');
      }

      const {
        sub: googleId,
        email,
        given_name,
        family_name,
        picture,
      } = payload;

      if (!email) {
        throw new UnauthorizedException('Email not found in Google token');
      }

      // Check if user exists
      let user = await this.prisma.user.findFirst({
        where: {
          OR: [
            { oauthProviderId: googleId, oauthProvider: 'google' },
            { email },
          ],
        },
        include: {
          profile: true,
          addresses: true,
        },
      });

      let isNewUser = false;

      if (user) {
        // Update existing user's OAuth information
        await this.prisma.user.update({
          where: { id: user.id },
          data: {
            oauthProvider: 'google',
            oauthProviderId: googleId,
            oauthAccessToken: accessToken,
            oauthExpiresAt: new Date(Date.now() + 3600 * 1000), // 1 hour
            lastLoginAt: new Date(),
          },
        });

        // Update profile picture if not set
        if (picture && !user.profile?.avatar) {
          await this.prisma.userProfile.update({
            where: { userId: user.id },
            data: { avatar: picture },
          });
        }
      } else {
        // Create new user
        isNewUser = true;
        user = await this.prisma.user.create({
          data: {
            email,
            oauthProvider: 'google',
            oauthProviderId: googleId,
            oauthAccessToken: accessToken,
            oauthExpiresAt: new Date(Date.now() + 3600 * 1000),
            role: UserRole.DONOR, // Default role
            userType: UserType.INDIVIDUAL, // Default user type
            isVerified: true, // Google users are pre-verified
            verificationStatus: 'VERIFIED',
            profile: {
              create: {
                firstName: given_name || '',
                lastName: family_name || '',
                displayName: `${given_name || ''} ${family_name || ''}`.trim(),
                avatar: picture,
              },
            },
            lastLoginAt: new Date(),
          },
          include: {
            profile: true,
            addresses: true,
          },
        });
      }

      // Generate tokens
      const tokens = await this.generateTokens(user.id, deviceInfo);

      return {
        user: this.excludePassword(user),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        isNewUser,
      };
    } catch (_error) {
      throw new UnauthorizedException('Google authentication failed');
    }
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    const { refreshToken } = refreshTokenDto;

    try {
      // Verify refresh token
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_SECRET'),
      });

      // Check if refresh token exists and is not revoked
      const tokenRecord = await this.prisma.refreshToken.findUnique({
        where: { token: refreshToken },
      });

      if (
        !tokenRecord ||
        tokenRecord.isRevoked ||
        tokenRecord.expiresAt < new Date()
      ) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Get user data
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          profile: true,
          addresses: true,
        },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(payload.sub);

      // Revoke old refresh token
      await this.prisma.refreshToken.update({
        where: { id: tokenRecord.id },
        data: { isRevoked: true },
      });

      return {
        user: this.excludePassword(user),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      };
    } catch (_error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async fetchUser(refreshTokenDto: RefreshTokenDto) {
    const { refreshToken } = refreshTokenDto;

    try {
      // Verify refresh token
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get('JWT_SECRET'),
      });

      // Check if refresh token exists and is not revoked
      const tokenRecord = await this.prisma.refreshToken.findUnique({
        where: { token: refreshToken },
      });

      if (
        !tokenRecord ||
        tokenRecord.isRevoked ||
        tokenRecord.expiresAt < new Date()
      ) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      // Get user data
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        include: {
          profile: true,
          addresses: true,
        },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      // Generate new tokens
      const tokens = await this.generateTokens(payload.sub);

      // Revoke old refresh token
      await this.prisma.refreshToken.update({
        where: { id: tokenRecord.id },
        data: { isRevoked: true },
      });

      return {
        user: this.excludePassword(user),
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      };
    } catch (_error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, refreshToken: string) {
    // Revoke refresh token
    await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        token: refreshToken,
      },
      data: { isRevoked: true },
    });

    return { message: 'Logged out successfully' };
  }

  async linkGoogleAccount(userId: string, googleLoginDto: GoogleLoginDto) {
    const { idToken, accessToken } = googleLoginDto;

    try {
      // Verify Google ID token
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience: this.configService.get('GOOGLE_CLIENT_ID'),
      });

      const payload = ticket.getPayload();
      if (!payload) {
        throw new UnauthorizedException('Invalid Google token');
      }

      const { sub: googleId } = payload;

      // Check if Google account is already linked to another user
      const existingGoogleUser = await this.prisma.user.findFirst({
        where: {
          oauthProviderId: googleId,
          oauthProvider: 'google',
          id: { not: userId },
        },
      });

      if (existingGoogleUser) {
        throw new ConflictException(
          'This Google account is already linked to another user',
        );
      }

      // Link Google account to current user
      await this.prisma.user.update({
        where: { id: userId },
        data: {
          oauthProvider: 'google',
          oauthProviderId: googleId,
          oauthAccessToken: accessToken,
          oauthExpiresAt: new Date(Date.now() + 3600 * 1000),
        },
      });

      return { message: 'Google account linked successfully' };
    } catch (_error) {
      throw new UnauthorizedException('Failed to link Google account');
    }
  }

  async unlinkGoogleAccount(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        oauthProvider: null,
        oauthProviderId: null,
        oauthAccessToken: null,
        oauthRefreshToken: null,
        oauthExpiresAt: null,
      },
    });

    return { message: 'Google account unlinked successfully' };
  }

  async forgotPassword(forgotPasswordDto: { email: string }) {
    const { email } = forgotPasswordDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return {
        message:
          'If an account with this email exists, a password reset link has been sent.',
      };
    }

    // Generate reset token
    const resetToken = this.jwtService.sign(
      { sub: user.id, type: 'password-reset' },
      { expiresIn: '1h' },
    );

    // Store reset token (you might want to create a separate table for this)
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        resetToken,
        resetTokenExpiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    // Send email with reset link (implement your email service here)
    // await this.emailService.sendPasswordResetEmail(email, resetToken);

    return {
      message:
        'If an account with this email exists, a password reset link has been sent.',
    };
  }

  async resetPassword(resetPasswordDto: {
    token: string;
    newPassword: string;
  }) {
    const { token, newPassword } = resetPasswordDto;

    try {
      // Verify token
      const payload = this.jwtService.verify(token);

      if (payload.type !== 'password-reset') {
        throw new UnauthorizedException('Invalid reset token');
      }

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (
        !user ||
        user.resetToken !== token ||
        !user.resetTokenExpiresAt ||
        user.resetTokenExpiresAt < new Date()
      ) {
        throw new UnauthorizedException('Invalid or expired reset token');
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password and clear reset token
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          password: hashedPassword,
          resetToken: null,
          resetTokenExpiresAt: null,
        },
      });

      return { message: 'Password reset successfully' };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid reset token');
    }
  }

  async verifyOtp(verifyOtpDto: { email: string; otp: string }) {
    const { email, otp } = verifyOtpDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if OTP is valid (implement your OTP verification logic here)
    // For now, we'll use a simple mock verification
    const isValidOtp = otp === '123456'; // Replace with actual OTP verification

    if (!isValidOtp) {
      throw new UnauthorizedException('Invalid OTP');
    }

    // Mark user as verified
    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
      },
    });

    // Generate tokens
    const tokens = await this.generateTokens(user.id);

    return {
      message: 'Email verified successfully',
      ...tokens,
      user: this.excludePassword(user),
    };
  }

  private async generateTokens(userId: string, deviceInfo?: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });
    const payload = { sub: userId, role: user?.role };

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('JWT_EXPIRES_IN'),
    });

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: this.configService.get('REFRESH_TOKEN_EXPIRES_IN'),
    });

    // Store refresh token
    await this.prisma.refreshToken.create({
      data: {
        userId,
        token: refreshToken,
        expiresAt: new Date(
          Date.now() +
            parseInt(
              this.configService
                .get('REFRESH_TOKEN_EXPIRES_IN')
                .replace('d', ''),
            ) *
              24 *
              60 *
              60 *
              1000,
        ),
        deviceInfo,
      },
    });

    return { accessToken, refreshToken };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        profile: true,
        addresses: true,
      },
    });

    if (
      user &&
      user.password &&
      (await bcrypt.compare(password, user.password))
    ) {
      return this.excludePassword(user);
    }
    return null;
  }

  private excludePassword(user: any) {
    const {
      password: _password,
      oauthAccessToken: _oauthAccessToken,
      oauthRefreshToken: _oauthRefreshToken,
      ...userWithoutSensitiveData
    } = user;
    return userWithoutSensitiveData;
  }
}
