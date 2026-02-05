import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';
import { MailOptions, EmailType } from './interfaces/mail.interface';

@Injectable()
export class MailService {
  private transporter!: nodemailer.Transporter;
  private readonly logger = new Logger(MailService.name);
  private templates: Map<string, handlebars.TemplateDelegate> = new Map();
  private layoutTemplate!: handlebars.TemplateDelegate;

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
    this.loadTemplates();
  }

  /**
   * Initialize email transporter
   */
  private initializeTransporter() {
    const gmailUser = this.configService.get('GMAIL_USER');
    const gmailPassword = this.configService.get('GMAIL_APP_PASSWORD');

    if (!gmailUser || !gmailPassword) {
      this.logger.warn(
        'Email credentials not configured. Email functionality will be disabled.',
      );
      return;
    }

    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPassword,
      },
    });

    this.logger.log('Email transporter initialized successfully');
  }

  /**
   * Load all email templates
   */
  private loadTemplates() {
    try {
      // Load layout template
      const layoutPath = path.join(
        __dirname,
        'templates',
        'layouts',
        'main.hbs',
      );
      const layoutContent = fs.readFileSync(layoutPath, 'utf-8');
      this.layoutTemplate = handlebars.compile(layoutContent);

      // Load email templates
      const templatesDir = path.join(__dirname, 'templates', 'emails');
      const files = fs.readdirSync(templatesDir);

      files.forEach((file) => {
        if (file.endsWith('.hbs')) {
          const templateName = file.replace('.hbs', '');
          const templatePath = path.join(templatesDir, file);
          const templateContent = fs.readFileSync(templatePath, 'utf-8');
          this.templates.set(templateName, handlebars.compile(templateContent));
        }
      });

      this.logger.log(`Loaded ${this.templates.size} email templates`);
    } catch (error: unknown) {
      this.logger.error(
        'Failed to load email templates',
        error instanceof Error ? error.stack : undefined,
      );
    }
  }

  /**
   * Render email template with layout
   */
  private renderTemplate(templateName: string, context: any): string {
    const template = this.templates.get(templateName);
    if (!template) {
      throw new Error(`Template ${templateName} not found`);
    }

    // Render email body
    const body = template(context);

    // Wrap in layout
    const html = this.layoutTemplate({
      body,
      subject: context.subject || '',
      year: new Date().getFullYear(),
      unsubscribeUrl: context.unsubscribeUrl || '#',
      preferencesUrl: context.preferencesUrl || '#',
      ...context,
    });

    return html;
  }

  /**
   * Send email using template
   */
  async sendMail(options: MailOptions): Promise<void> {
    if (!this.transporter) {
      this.logger.warn(
        'Email transporter not initialized. Skipping email send.',
      );
      return;
    }

    try {
      const html = this.renderTemplate(options.template, options.context);

      const mailOptions = {
        from: {
          name: 'FoodShare Network',
          address: this.configService.get('GMAIL_USER'),
        },
        to: options.to,
        subject: options.subject,
        html,
        cc: options.cc,
        bcc: options.bcc,
        attachments: options.attachments,
      };

      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully: ${info.messageId}`);
    } catch (error: unknown) {
      this.logger.error(
        'Failed to send email',
        error instanceof Error ? error.stack : undefined,
      );
      throw error;
    }
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(
    email: string,
    firstName: string,
    verificationToken: string,
  ): Promise<void> {
    const frontendUrl =
      this.configService.get('FRONTEND_URL') || 'http://localhost:3000';

    await this.sendMail({
      to: email,
      subject: 'Welcome to FoodShare Network! 🍎',
      template: EmailType.WELCOME,
      context: {
        firstName,
        verificationUrl: `${frontendUrl}/verify-email?token=${verificationToken}`,
        subject: 'Welcome to FoodShare Network! 🍎',
      },
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(
    email: string,
    firstName: string,
    resetToken: string,
  ): Promise<void> {
    const frontendUrl =
      this.configService.get('FRONTEND_URL') || 'http://localhost:3000';

    await this.sendMail({
      to: email,
      subject: 'Reset Your Password - FoodShare Network',
      template: EmailType.PASSWORD_RESET,
      context: {
        firstName,
        resetUrl: `${frontendUrl}/reset-password?token=${resetToken}`,
        subject: 'Reset Your Password - FoodShare Network',
      },
    });
  }

  /**
   * Send donation created confirmation
   */
  async sendDonationCreatedEmail(
    email: string,
    donorName: string,
    donation: any,
  ): Promise<void> {
    const frontendUrl =
      this.configService.get('FRONTEND_URL') || 'http://localhost:3000';

    await this.sendMail({
      to: email,
      subject: `Your Donation "${donation.title}" Has Been Posted!`,
      template: EmailType.DONATION_CREATED,
      context: {
        donorName,
        donationTitle: donation.title,
        category: donation.category,
        quantity: donation.quantity,
        unit: donation.unit,
        availableUntil: new Date(donation.availableUntil).toLocaleString(),
        pickupLocation: donation.address?.street || 'Not specified',
        donationUrl: `${frontendUrl}/donations/${donation.id}`,
        subject: `Your Donation "${donation.title}" Has Been Posted!`,
      },
    });
  }

  /**
   * Send donation claimed notification
   */
  async sendDonationClaimedEmail(
    donorEmail: string,
    donorName: string,
    claimantName: string,
    donation: any,
    claim: any,
  ): Promise<void> {
    const frontendUrl =
      this.configService.get('FRONTEND_URL') || 'http://localhost:3000';

    await this.sendMail({
      to: donorEmail,
      subject: `Your donation "${donation.title}" has been claimed!`,
      template: EmailType.DONATION_CLAIMED,
      context: {
        donorName,
        claimantName,
        donationTitle: donation.title,
        claimId: claim.id,
        scheduledTime: new Date(claim.scheduledPickupTime).toLocaleString(),
        pickupLocation: donation.address?.street || 'Not specified',
        pickupInstructions: donation.pickupInstructions,
        claimUrl: `${frontendUrl}/claims/${claim.id}`,
        chatUrl: `${frontendUrl}/messages/${claim.id}`,
        totalDonations: 0, // These should come from user stats
        peopleHelped: 0,
        carbonSaved: 0,
        subject: `Your donation "${donation.title}" has been claimed!`,
      },
    });
  }

  /**
   * Send pickup reminder
   */
  async sendPickupReminderEmail(
    recipientEmail: string,
    recipientName: string,
    donation: any,
    claim: any,
    donorName: string,
  ): Promise<void> {
    const frontendUrl =
      this.configService.get('FRONTEND_URL') || 'http://localhost:3000';

    await this.sendMail({
      to: recipientEmail,
      subject: `Pickup Reminder: ${donation.title}`,
      template: EmailType.PICKUP_REMINDER,
      context: {
        recipientName,
        donationTitle: donation.title,
        scheduledTime: new Date(claim.scheduledPickupTime).toLocaleString(),
        timeFromNow: this.getTimeFromNow(claim.scheduledPickupTime),
        pickupAddress: donation.address?.street || 'Not specified',
        donorName,
        phoneNumber: claim.phoneNumber,
        specialRequirements: donation.specialRequirements,
        directionsUrl: `https://maps.google.com/?q=${donation.address?.latitude},${donation.address?.longitude}`,
        contactDonorUrl: `${frontendUrl}/messages/${claim.id}`,
        subject: `Pickup Reminder: ${donation.title}`,
      },
    });
  }

  /**
   * Send weekly summary email
   */
  async sendWeeklySummaryEmail(
    email: string,
    firstName: string,
    summary: any,
  ): Promise<void> {
    const frontendUrl =
      this.configService.get('FRONTEND_URL') || 'http://localhost:3000';

    await this.sendMail({
      to: email,
      subject: 'Your Weekly Impact Summary 📊',
      template: EmailType.WEEKLY_SUMMARY,
      context: {
        firstName,
        weekStart: summary.weekStart,
        weekEnd: summary.weekEnd,
        donationsPosted: summary.donationsPosted,
        donationsClaimed: summary.donationsClaimed,
        peopleHelped: summary.peopleHelped,
        carbonSaved: summary.carbonSaved,
        foodWastePrevented: summary.foodWastePrevented,
        moneySaved: summary.moneySaved,
        achievements: summary.achievements,
        newBadges: summary.newBadges,
        topCategory: summary.topCategory,
        peakTime: summary.peakTime,
        communityRank: summary.communityRank,
        dashboardUrl: `${frontendUrl}/dashboard`,
        subject: 'Your Weekly Impact Summary 📊',
      },
    });
  }

  /**
   * Send achievement unlocked email
   */
  async sendAchievementUnlockedEmail(
    email: string,
    firstName: string,
    achievement: any,
  ): Promise<void> {
    const frontendUrl =
      this.configService.get('FRONTEND_URL') || 'http://localhost:3000';

    await this.sendMail({
      to: email,
      subject: `🎉 Achievement Unlocked: ${achievement.name}!`,
      template: EmailType.ACHIEVEMENT_UNLOCKED,
      context: {
        firstName,
        achievementIcon: achievement.icon || '🏆',
        achievementName: achievement.name,
        achievementDescription: achievement.description,
        points: achievement.points,
        badge: achievement.badge,
        totalPoints: achievement.userTotalPoints,
        achievementsCount: achievement.userAchievementsCount,
        totalAchievements: achievement.totalAchievements,
        rank: achievement.userRank,
        nextAchievement: achievement.nextAchievement,
        progressPercentage: achievement.progressPercentage,
        achievementsUrl: `${frontendUrl}/gamification`,
        shareUrl: `${frontendUrl}/share/achievement/${achievement.id}`,
        subject: `🎉 Achievement Unlocked: ${achievement.name}!`,
      },
    });
  }

  /**
   * Helper: Get time from now
   */
  private getTimeFromNow(date: Date): string {
    const now = new Date();
    const diff = new Date(date).getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 24) {
      const days = Math.floor(hours / 24);
      return `${days} day${days > 1 ? 's' : ''}`;
    }
    if (hours > 0) {
      return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minutes`;
    }
    return `${minutes} minutes`;
  }

  /**
   * Test email configuration
   */
  async testConnection(): Promise<boolean> {
    if (!this.transporter) {
      return false;
    }

    try {
      await this.transporter.verify();
      this.logger.log('Email connection verified successfully');
      return true;
    } catch (error: unknown) {
      this.logger.error(
        'Email connection failed',
        error instanceof Error ? error.stack : undefined,
      );
      return false;
    }
  }
}
