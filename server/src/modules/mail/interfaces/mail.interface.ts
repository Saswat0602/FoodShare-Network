export interface MailConfig {
  from: string;
  host?: string;
  port?: number;
  secure?: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

export interface MailOptions {
  to: string | string[];
  subject: string;
  template: string;
  context: Record<string, any>;
  attachments?: Attachment[];
  cc?: string | string[];
  bcc?: string | string[];
}

export interface Attachment {
  filename: string;
  path?: string;
  content?: Buffer | string;
  contentType?: string;
}

export interface EmailTemplate {
  subject: string;
  template: string;
}

export enum EmailType {
  // Authentication
  WELCOME = 'welcome',
  EMAIL_VERIFICATION = 'email-verification',
  PASSWORD_RESET = 'password-reset',
  PASSWORD_CHANGED = 'password-changed',
  
  // Donations
  DONATION_CREATED = 'donation-created',
  DONATION_CLAIMED = 'donation-claimed',
  DONATION_EXPIRED = 'donation-expired',
  DONATION_CANCELLED = 'donation-cancelled',
  
  // Claims
  CLAIM_CONFIRMED = 'claim-confirmed',
  CLAIM_REJECTED = 'claim-rejected',
  CLAIM_COMPLETED = 'claim-completed',
  
  // Pickup
  PICKUP_SCHEDULED = 'pickup-scheduled',
  PICKUP_REMINDER = 'pickup-reminder',
  PICKUP_COMPLETED = 'pickup-completed',
  
  // Ratings & Reviews
  RATING_REQUEST = 'rating-request',
  RATING_RECEIVED = 'rating-received',
  
  // System
  SYSTEM_NOTIFICATION = 'system-notification',
  ACCOUNT_SUSPENDED = 'account-suspended',
  ACCOUNT_DELETED = 'account-deleted',
  
  // Reports
  WEEKLY_SUMMARY = 'weekly-summary',
  MONTHLY_IMPACT = 'monthly-impact',
  ACHIEVEMENT_UNLOCKED = 'achievement-unlocked',
}

