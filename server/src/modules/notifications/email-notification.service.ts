import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as handlebars from 'handlebars';

@Injectable()
export class EmailNotificationService {
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const emailService = this.configService.get('EMAIL_SERVICE');
    
    if (emailService === 'sendgrid') {
      this.transporter = nodemailer.createTransporter({
        service: 'SendGrid',
        auth: {
          user: 'apikey',
          pass: this.configService.get('SENDGRID_API_KEY'),
        },
      });
    } else {
      // Default SMTP configuration
      this.transporter = nodemailer.createTransporter({
        host: this.configService.get('SMTP_HOST'),
        port: this.configService.get('SMTP_PORT'),
        secure: true,
        auth: {
          user: this.configService.get('SMTP_USER'),
          pass: this.configService.get('SMTP_PASS'),
        },
      });
    }
  }

  async sendNotificationEmail(notification: any) {
    const user = await this.getUserById(notification.userId);
    if (!user) return;

    const template = this.getEmailTemplate(notification.type);
    const html = template({
      userName: user.profile?.firstName || user.email,
      title: notification.title,
      message: notification.message,
      actionUrl: notification.actionUrl,
      actionLabel: notification.actionLabel,
      data: notification.data,
    });

    const mailOptions = {
      from: this.configService.get('EMAIL_FROM'),
      to: user.email,
      subject: notification.title,
      html,
    };

    try {
      await this.transporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Email notification failed:', error);
      throw error;
    }
  }

  async sendWelcomeEmail(user: any) {
    const template = this.getWelcomeEmailTemplate();
    const html = template({
      userName: user.profile?.firstName || user.email,
      verificationUrl: `${this.configService.get('FRONTEND_URL')}/verify-email?token=${user.verificationToken}`,
    });

    const mailOptions = {
      from: this.configService.get('EMAIL_FROM'),
      to: user.email,
      subject: 'Welcome to FoodShare Network!',
      html,
    };

    await this.transporter.sendMail(mailOptions);
  }

  async sendPasswordResetEmail(user: any, resetToken: string) {
    const template = this.getPasswordResetTemplate();
    const html = template({
      userName: user.profile?.firstName || user.email,
      resetUrl: `${this.configService.get('FRONTEND_URL')}/reset-password?token=${resetToken}`,
    });

    const mailOptions = {
      from: this.configService.get('EMAIL_FROM'),
      to: user.email,
      subject: 'Reset Your Password - FoodShare Network',
      html,
    };

    await this.transporter.sendMail(mailOptions);
  }

  async sendDonationClaimedEmail(donation: any, claim: any) {
    const donor = await this.getUserById(donation.donorId);
    const claimant = await this.getUserById(claim.claimantId);

    const template = this.getDonationClaimedTemplate();
    const html = template({
      donorName: donor.profile?.firstName || donor.email,
      claimantName: claimant.profile?.firstName || claimant.email,
      donationTitle: donation.title,
      claimId: claim.id,
      scheduledTime: claim.scheduledPickupTime,
    });

    const mailOptions = {
      from: this.configService.get('EMAIL_FROM'),
      to: donor.email,
      subject: `Your donation "${donation.title}" has been claimed!`,
      html,
    };

    await this.transporter.sendMail(mailOptions);
  }

  private getEmailTemplate(type: string) {
    const templates = {
      NEW_DONATION: handlebars.compile(`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>{{title}}</h2>
          <p>Hello {{userName}},</p>
          <p>{{message}}</p>
          {{#if actionUrl}}
          <a href="{{actionUrl}}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
            {{actionLabel}}
          </a>
          {{/if}}
        </div>
      `),
      PICKUP_REMINDER: handlebars.compile(`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>{{title}}</h2>
          <p>Hello {{userName}},</p>
          <p>{{message}}</p>
          <p><strong>Don't forget to bring:</strong></p>
          <ul>
            <li>Valid ID</li>
            <li>Transportation arrangements</li>
            <li>Any special requirements</li>
          </ul>
          {{#if actionUrl}}
          <a href="{{actionUrl}}" style="background-color: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
            {{actionLabel}}
          </a>
          {{/if}}
        </div>
      `),
      default: handlebars.compile(`
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>{{title}}</h2>
          <p>Hello {{userName}},</p>
          <p>{{message}}</p>
          {{#if actionUrl}}
          <a href="{{actionUrl}}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
            {{actionLabel}}
          </a>
          {{/if}}
        </div>
      `),
    };

    return templates[type] || templates.default;
  }

  private getWelcomeEmailTemplate() {
    return handlebars.compile(`
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1>Welcome to FoodShare Network! 🍎</h1>
        <p>Hello {{userName}},</p>
        <p>Thank you for joining FoodShare Network! We're excited to have you as part of our community dedicated to reducing food waste and helping those in need.</p>
        <p>To get started, please verify your email address:</p>
        <a href="{{verificationUrl}}" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
          Verify Email Address
        </a>
        <p>If you have any questions, feel free to reach out to our support team.</p>
        <p>Best regards,<br>The FoodShare Network Team</p>
      </div>
    `);
  }

  private getPasswordResetTemplate() {
    return handlebars.compile(`
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Reset Your Password</h2>
        <p>Hello {{userName}},</p>
        <p>We received a request to reset your password. Click the button below to create a new password:</p>
        <a href="{{resetUrl}}" style="background-color: #2196F3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px;">
          Reset Password
        </a>
        <p>This link will expire in 1 hour for security reasons.</p>
        <p>If you didn't request this password reset, please ignore this email.</p>
        <p>Best regards,<br>The FoodShare Network Team</p>
      </div>
    `);
  }

  private getDonationClaimedTemplate() {
    return handlebars.compile(`
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Your Donation Has Been Claimed! 🎉</h2>
        <p>Hello {{donorName}},</p>
        <p>Great news! Your donation "<strong>{{donationTitle}}</strong>" has been claimed by {{claimantName}}.</p>
        <p><strong>Pickup Details:</strong></p>
        <ul>
          <li>Claim ID: {{claimId}}</li>
          <li>Scheduled Time: {{scheduledTime}}</li>
        </ul>
        <p>Please ensure the donation is ready for pickup at the scheduled time.</p>
        <p>Thank you for making a difference in your community!</p>
        <p>Best regards,<br>The FoodShare Network Team</p>
      </div>
    `);
  }

  private async getUserById(userId: string) {
    // This would typically use a service to get user data
    // For now, returning a mock implementation
    return {
      id: userId,
      email: 'user@example.com',
      profile: { firstName: 'User' },
    };
  }
} 