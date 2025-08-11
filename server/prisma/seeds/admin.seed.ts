import { PrismaClient, ReportType, ReportStatus, NotificationType, NotificationPriority, VerificationStatus } from '@prisma/client';

export async function seedAdminData(prisma: PrismaClient, users: any[]) {
  console.log('🔧 Seeding admin data...');

  const adminUser = users.find(user => user.role === 'ADMIN');
  const regularUsers = users.filter(user => user.role !== 'ADMIN');

  // Create comprehensive reports for moderation testing
  const reports = await Promise.all([
    prisma.report.create({
      data: {
        reporterId: regularUsers[0]?.id || users[0].id,
        reportedUserId: regularUsers[1]?.id,
        type: ReportType.INAPPROPRIATE_CONTENT,
        status: ReportStatus.PENDING,
        title: 'Inappropriate donation description',
        description: 'The donation description contains inappropriate language and offensive terms.',
        evidence: ['https://example.com/evidence1.jpg', 'https://example.com/screenshot1.png']
      }
    }),
    prisma.report.create({
      data: {
        reporterId: regularUsers[1]?.id || users[1].id,
        reportedUserId: regularUsers[0]?.id,
        type: ReportType.NO_SHOW,
        status: ReportStatus.UNDER_REVIEW,
        title: 'User did not show up for pickup',
        description: 'Scheduled pickup was missed without notification. This is the second time this user has done this.',
        evidence: ['https://example.com/pickup_log.png']
      }
    }),
    prisma.report.create({
      data: {
        reporterId: regularUsers[2]?.id || users[2].id,
        type: ReportType.POOR_QUALITY,
        status: ReportStatus.RESOLVED,
        title: 'Food quality issues',
        description: 'Donated food was not in good condition as described. Items were expired and unsafe.',
        evidence: ['https://example.com/evidence2.jpg', 'https://example.com/food_photos.jpg'],
        resolvedBy: adminUser?.id,
        resolvedAt: new Date(),
        resolution: 'Issue resolved with user education. Donor has been warned about food safety standards.'
      }
    }),
    prisma.report.create({
      data: {
        reporterId: regularUsers[0]?.id || users[0].id,
        type: ReportType.SAFETY_CONCERN,
        status: ReportStatus.DISMISSED,
        title: 'Safety concern reported',
        description: 'Potential safety issue with pickup location. Area appears to be unsafe.',
        evidence: [],
        resolvedBy: adminUser?.id,
        resolvedAt: new Date(),
        resolution: 'Investigation completed, no safety issues found. Location is in a well-lit public area.'
      }
    }),
    prisma.report.create({
      data: {
        reporterId: regularUsers[1]?.id || users[1].id,
        reportedUserId: regularUsers[2]?.id,
        type: ReportType.FAKE_DONATION,
        status: ReportStatus.PENDING,
        title: 'Suspicious donation listing',
        description: 'This donation seems fake. User has listed expensive items but photos look stock images.',
        evidence: ['https://example.com/suspicious_photos.jpg']
      }
    }),
    prisma.report.create({
      data: {
        reporterId: regularUsers[2]?.id || users[2].id,
        reportedUserId: regularUsers[0]?.id,
        type: ReportType.HARASSMENT,
        status: ReportStatus.UNDER_REVIEW,
        title: 'Harassment in messages',
        description: 'User sent inappropriate and harassing messages during pickup coordination.',
        evidence: ['https://example.com/message_screenshots.jpg']
      }
    }),
    prisma.report.create({
      data: {
        reporterId: regularUsers[0]?.id || users[0].id,
        type: ReportType.SPAM,
        status: ReportStatus.RESOLVED,
        title: 'Spam donations',
        description: 'User is posting multiple identical donations repeatedly.',
        evidence: ['https://example.com/spam_listings.jpg'],
        resolvedBy: adminUser?.id,
        resolvedAt: new Date(),
        resolution: 'User warned about spam policy. Duplicate listings removed.'
      }
    }),
    prisma.report.create({
      data: {
        reporterId: regularUsers[1]?.id || users[1].id,
        type: ReportType.OTHER,
        status: ReportStatus.PENDING,
        title: 'General complaint',
        description: 'User behavior is concerning but doesn\'t fit other categories.',
        evidence: []
      }
    })
  ]);

  // Create comprehensive notifications for testing
  const notifications = await Promise.all([
    prisma.notification.create({
      data: {
        userId: regularUsers[0]?.id || users[0].id,
        type: NotificationType.VERIFICATION_STATUS,
        priority: NotificationPriority.HIGH,
        title: 'Account Verification Complete',
        message: 'Your account has been successfully verified. You can now access all features.',
        data: { action: 'verification_complete' },
        isRead: false
      }
    }),
    prisma.notification.create({
      data: {
        userId: regularUsers[1]?.id || users[1].id,
        type: NotificationType.NEW_DONATION,
        priority: NotificationPriority.MEDIUM,
        title: 'New Donation Available',
        message: 'A new donation matching your preferences is available nearby.',
        data: { donationId: 'sample-donation-id' },
        isRead: true
      }
    }),
    prisma.notification.create({
      data: {
        userId: regularUsers[2]?.id || users[2].id,
        type: NotificationType.PICKUP_REMINDER,
        priority: NotificationPriority.HIGH,
        title: 'Pickup Reminder',
        message: 'Don\'t forget to pick up your claimed donation within the next 2 hours.',
        data: { pickupId: 'sample-pickup-id' },
        isRead: false
      }
    }),
    prisma.notification.create({
      data: {
        userId: regularUsers[0]?.id || users[0].id,
        type: NotificationType.SYSTEM_ANNOUNCEMENT,
        priority: NotificationPriority.LOW,
        title: 'Platform Maintenance',
        message: 'Scheduled maintenance will occur tonight from 2-4 AM EST.',
        data: { maintenanceWindow: '2024-01-15T02:00:00Z' },
        isRead: false
      }
    }),
    prisma.notification.create({
      data: {
        userId: regularUsers[1]?.id || users[1].id,
        type: NotificationType.ACHIEVEMENT_UNLOCKED,
        priority: NotificationPriority.MEDIUM,
        title: 'Achievement Unlocked!',
        message: 'Congratulations! You\'ve earned the "First Donation" badge.',
        data: { achievementId: 'first-donation-badge' },
        isRead: false
      }
    }),
    prisma.notification.create({
      data: {
        userId: regularUsers[2]?.id || users[2].id,
        type: NotificationType.RATING_RECEIVED,
        priority: NotificationPriority.MEDIUM,
        title: 'New Rating Received',
        message: 'You received a 5-star rating for your recent donation.',
        data: { rating: 5, donationId: 'donation-123' },
        isRead: true
      }
    })
  ]);

  // Create comprehensive activity logs for admin tracking
  const activityLogs = await Promise.all([
    prisma.activityLog.create({
      data: {
        userId: adminUser?.id,
        entity: 'user',
        entityId: regularUsers[0]?.id,
        action: 'verification_updated',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        metadata: { 
          oldStatus: 'PENDING', 
          newStatus: 'VERIFIED' 
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser?.id,
        entity: 'report',
        entityId: reports[2]?.id,
        action: 'status_updated',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        metadata: { 
          oldStatus: 'UNDER_REVIEW', 
          newStatus: 'RESOLVED' 
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser?.id,
        entity: 'system',
        action: 'maintenance_scheduled',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        metadata: { 
          maintenanceDate: '2024-01-15T02:00:00Z',
          duration: '2 hours' 
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser?.id,
        entity: 'system_setting',
        action: 'updated',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        metadata: { 
          setting: 'maintenance_mode',
          value: 'true' 
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser?.id,
        entity: 'export',
        action: 'data_exported',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        metadata: { 
          format: 'CSV',
          recordCount: 150,
          exportType: 'user_data' 
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: regularUsers[0]?.id,
        entity: 'donation',
        entityId: 'donation-123',
        action: 'created',
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0)',
        metadata: { 
          category: 'FRUITS_VEGETABLES',
          quantity: 5 
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: regularUsers[1]?.id,
        entity: 'claim',
        entityId: 'claim-456',
        action: 'created',
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0 (Android; Mobile)',
        metadata: { 
          donationId: 'donation-123',
          pickupTime: '2024-01-15T14:00:00Z' 
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser?.id,
        entity: 'user',
        entityId: regularUsers[1]?.id,
        action: 'suspended',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        metadata: { 
          reason: 'Multiple violations',
          duration: '7 days' 
        }
      }
    })
  ]);

  // Create comprehensive system settings
  const systemSettings = await Promise.all([
    prisma.systemSetting.create({
      data: {
        key: 'maintenance_mode',
        value: 'false',
        dataType: 'boolean',
        category: 'system',
        description: 'Enable maintenance mode for the application',
        isPublic: true
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'max_donation_quantity',
        value: '100',
        dataType: 'number',
        category: 'donations',
        description: 'Maximum quantity allowed for a single donation',
        isPublic: true
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'donation_expiry_hours',
        value: '48',
        dataType: 'number',
        category: 'donations',
        description: 'Default expiry time for donations in hours',
        isPublic: true
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'verification_required',
        value: 'true',
        dataType: 'boolean',
        category: 'security',
        description: 'Whether user verification is required for donations',
        isPublic: true
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'auto_approve_donations',
        value: 'false',
        dataType: 'boolean',
        category: 'donations',
        description: 'Automatically approve new donations',
        isPublic: false
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'notification_cooldown_minutes',
        value: '30',
        dataType: 'number',
        category: 'notifications',
        description: 'Minimum time between notifications for the same user',
        isPublic: false
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'max_upload_size_mb',
        value: '10',
        dataType: 'number',
        category: 'uploads',
        description: 'Maximum file upload size in megabytes',
        isPublic: true
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'platform_announcement',
        value: 'Welcome to FoodShare Network - Together we can reduce food waste!',
        dataType: 'string',
        category: 'ui',
        description: 'Platform-wide announcement message',
        isPublic: true
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'enable_social_features',
        value: 'true',
        dataType: 'boolean',
        category: 'features',
        description: 'Enable social features like following and community posts',
        isPublic: false
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'min_rating_for_donations',
        value: '3.0',
        dataType: 'number',
        category: 'quality',
        description: 'Minimum user rating required to make donations',
        isPublic: false
      }
    })
  ]);

  // Create comprehensive verification documents for admin verification workflow
  const verificationDocuments = await Promise.all([
    prisma.verificationDocument.create({
      data: {
        userId: regularUsers[0]?.id || users[0].id,
        documentType: 'government_id',
        documentUrl: 'https://example.com/documents/id_proof_1.jpg',
        documentNumber: 'ID123456789',
        status: VerificationStatus.VERIFIED,
        reviewedBy: adminUser?.id,
        reviewedAt: new Date(),
        reviewNotes: 'Document verified successfully. Clear government-issued ID.'
      }
    }),
    prisma.verificationDocument.create({
      data: {
        userId: regularUsers[1]?.id || users[1].id,
        documentType: 'organization_license',
        documentUrl: 'https://example.com/documents/license_1.pdf',
        documentNumber: 'LIC987654321',
        status: VerificationStatus.PENDING,
        reviewNotes: 'Pending review - document appears to be expired'
      }
    }),
    prisma.verificationDocument.create({
      data: {
        userId: regularUsers[2]?.id || users[2].id,
        documentType: 'address_proof',
        documentUrl: 'https://example.com/documents/address_1.jpg',
        documentNumber: null,
        status: VerificationStatus.REJECTED,
        reviewedBy: adminUser?.id,
        reviewedAt: new Date(),
        reviewNotes: 'Document unclear, please provide a clearer copy with current date visible'
      }
    }),
    prisma.verificationDocument.create({
      data: {
        userId: regularUsers[0]?.id || users[0].id,
        documentType: 'business_license',
        documentUrl: 'https://example.com/documents/business_license.pdf',
        documentNumber: 'BUS456789123',
        status: VerificationStatus.PENDING,
        reviewNotes: 'Business license submitted, under review'
      }
    }),
    prisma.verificationDocument.create({
      data: {
        userId: regularUsers[1]?.id || users[1].id,
        documentType: 'charity_registration',
        documentUrl: 'https://example.com/documents/charity_reg.pdf',
        documentNumber: 'CHAR789123456',
        status: VerificationStatus.VERIFIED,
        reviewedBy: adminUser?.id,
        reviewedAt: new Date(),
        reviewNotes: 'Charity registration verified. Valid non-profit organization.'
      }
    })
  ]);

  // Create audit logs for tracking changes
  const auditLogs = await Promise.all([
    prisma.auditLog.create({
      data: {
        entity: 'user',
        entityId: regularUsers[0]?.id || users[0].id,
        action: 'updated',
        userId: adminUser?.id,
        oldValues: { verificationStatus: 'PENDING' },
        newValues: { verificationStatus: 'VERIFIED' },
        changedFields: ['verificationStatus'],
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        requestId: 'req-123'
      }
    }),
    prisma.auditLog.create({
      data: {
        entity: 'donation',
        entityId: 'donation-123',
        action: 'created',
        userId: regularUsers[0]?.id,
        oldValues: undefined,
        newValues: { title: 'Fresh Vegetables', category: 'FRUITS_VEGETABLES' },
        changedFields: ['title', 'category', 'quantity'],
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0)',
        requestId: 'req-124'
      }
    }),
    prisma.auditLog.create({
      data: {
        entity: 'report',
        entityId: reports[2]?.id,
        action: 'updated',
        userId: adminUser?.id,
        oldValues: { status: 'UNDER_REVIEW' },
        newValues: { status: 'RESOLVED' },
        changedFields: ['status', 'resolvedBy', 'resolvedAt'],
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        requestId: 'req-125'
      }
    })
  ]);

  // Create API usage logs for rate limiting
  const apiUsage = await Promise.all([
    prisma.apiUsage.create({
      data: {
        userId: regularUsers[0]?.id,
        endpoint: '/api/donations',
        method: 'GET',
        statusCode: 200,
        rateLimitKey: 'user:123:donations',
        rateLimitPeriod: 'minute',
        responseTime: 150,
        requestSize: 1024,
        responseSize: 2048,
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0)',
        requestId: 'req-126'
      }
    }),
    prisma.apiUsage.create({
      data: {
        userId: regularUsers[1]?.id,
        endpoint: '/api/claims',
        method: 'POST',
        statusCode: 201,
        rateLimitKey: 'user:456:claims',
        rateLimitPeriod: 'hour',
        responseTime: 200,
        requestSize: 512,
        responseSize: 1024,
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0 (Android; Mobile)',
        requestId: 'req-127'
      }
    }),
    prisma.apiUsage.create({
      data: {
        userId: adminUser?.id,
        endpoint: '/api/admin/users',
        method: 'GET',
        statusCode: 200,
        rateLimitKey: 'admin:789:users',
        rateLimitPeriod: 'minute',
        responseTime: 100,
        requestSize: 256,
        responseSize: 4096,
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
        requestId: 'req-128'
      }
    })
  ]);

  // Create donation analytics for enhanced reporting
  const donationAnalytics = await Promise.all([
    prisma.donationAnalytics.create({
      data: {
        date: new Date(),
        totalDonations: 25,
        totalClaims: 18,
        totalCompletions: 15,
        totalExpired: 2,
        totalCancelled: 1,
        averageRating: 4.2,
        totalRatings: 12,
        activeUsers: 45,
        newUsers: 8,
        returningUsers: 37,
        topCities: { 'Springfield': 10, 'Chicago': 8, 'Peoria': 7 },
        topStates: { 'IL': 25 },
        categoryBreakdown: { 'FRUITS_VEGETABLES': 12, 'BAKERY_ITEMS': 8, 'DAIRY_PRODUCTS': 5 }
      }
    }),
    prisma.donationAnalytics.create({
      data: {
        date: new Date(Date.now() - 24 * 60 * 60 * 1000), // Yesterday
        totalDonations: 22,
        totalClaims: 16,
        totalCompletions: 14,
        totalExpired: 1,
        totalCancelled: 0,
        averageRating: 4.1,
        totalRatings: 10,
        activeUsers: 42,
        newUsers: 6,
        returningUsers: 36,
        topCities: { 'Springfield': 9, 'Chicago': 7, 'Peoria': 6 },
        topStates: { 'IL': 22 },
        categoryBreakdown: { 'FRUITS_VEGETABLES': 11, 'BAKERY_ITEMS': 7, 'DAIRY_PRODUCTS': 4 }
      }
    })
  ]);

  // Create user analytics for individual tracking
  const userAnalytics = await Promise.all([
    prisma.userAnalytics.create({
      data: {
        userId: regularUsers[0]?.id || users[0].id,
        date: new Date(),
        loginCount: 3,
        donationCount: 2,
        claimCount: 0,
        ratingCount: 1,
        sessionDuration: 45,
        pageViews: 25,
        apiCalls: 15,
        totalDonations: 45,
        totalClaims: 0,
        totalVolunteerHours: 12.5,
        carbonSaved: 150.5
      }
    }),
    prisma.userAnalytics.create({
      data: {
        userId: regularUsers[1]?.id || users[1].id,
        date: new Date(),
        loginCount: 2,
        donationCount: 0,
        claimCount: 3,
        ratingCount: 2,
        sessionDuration: 30,
        pageViews: 18,
        apiCalls: 12,
        totalDonations: 0,
        totalClaims: 25,
        totalVolunteerHours: 8.0,
        carbonSaved: 200.0
      }
    })
  ]);

  // Create search index entries for optimization
  const searchIndex = await Promise.all([
    prisma.searchIndex.create({
      data: {
        entity: 'donation',
        entityId: 'donation-123',
        title: 'Fresh Organic Vegetables',
        description: 'Fresh organic vegetables from local garden',
        tags: ['organic', 'fresh', 'local'],
        categories: ['FRUITS_VEGETABLES'],
        city: 'Springfield',
        state: 'IL',
        country: 'USA',
        latitude: 39.7817,
        longitude: -89.6501,
        status: 'active',
        priority: 1
      }
    }),
    prisma.searchIndex.create({
      data: {
        entity: 'user',
        entityId: regularUsers[0]?.id || users[0].id,
        title: 'Sarah Johnson',
        description: 'Passionate about reducing food waste and helping my community',
        tags: ['donor', 'verified', 'active'],
        categories: ['INDIVIDUAL'],
        city: 'Springfield',
        state: 'IL',
        country: 'USA',
        latitude: 39.7817,
        longitude: -89.6501,
        status: 'active',
        priority: 1
      }
    }),
    prisma.searchIndex.create({
      data: {
        entity: 'user',
        entityId: regularUsers[1]?.id || users[1].id,
        title: 'Community Food Bank',
        description: 'Local food bank serving the community',
        tags: ['charity', 'verified', 'organization'],
        categories: ['FOOD_BANK'],
        city: 'Chicago',
        state: 'IL',
        country: 'USA',
        latitude: 41.8781,
        longitude: -87.6298,
        status: 'active',
        priority: 2
      }
    })
  ]);

  console.log('✅ Admin data seeded successfully');
  console.log(`📊 Created ${auditLogs.length} audit logs, ${apiUsage.length} API usage records`);
  console.log(`📈 Created ${donationAnalytics.length} donation analytics, ${userAnalytics.length} user analytics`);
  console.log(`🔍 Created ${searchIndex.length} search index entries`);

  return {
    reports,
    notifications,
    activityLogs,
    systemSettings,
    verificationDocuments,
    auditLogs,
    apiUsage,
    donationAnalytics,
    userAnalytics,
    searchIndex
  };
}
