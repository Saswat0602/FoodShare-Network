import { PrismaClient, UserRole, ReportType, ReportStatus, NotificationType, NotificationPriority, VerificationStatus } from '@prisma/client';

export async function seedAdminData(prisma: PrismaClient, users: any[]) {
  console.log('🛡️ Seeding admin-related data...');

  const adminUser = users.find(user => user.role === UserRole.ADMIN);
  const regularUsers = users.filter(user => user.role !== UserRole.ADMIN);

  if (!adminUser) {
    console.log('❌ No admin user found, skipping admin data seeding');
    return { reports: [], notifications: [], activityLogs: [], systemSettings: [] };
  }

  // Create sample reports
  const reports = await Promise.all([
    prisma.report.create({
      data: {
        type: ReportType.INAPPROPRIATE_CONTENT,
        status: ReportStatus.PENDING,
        description: 'User posted inappropriate content in donation description',
        reporterId: regularUsers[0]?.id,
        reportedUserId: regularUsers[1]?.id,
        metadata: {
          donationId: 'some-donation-id',
          reportedContent: 'Inappropriate language in donation title'
        }
      }
    }),
    prisma.report.create({
      data: {
        type: ReportType.NO_SHOW,
        status: ReportStatus.UNDER_REVIEW,
        description: 'Donor did not show up for scheduled pickup',
        reporterId: regularUsers[1]?.id,
        reportedUserId: regularUsers[0]?.id,
        reviewedBy: adminUser.id,
        metadata: {
          pickupId: 'some-pickup-id',
          scheduledTime: new Date().toISOString()
        }
      }
    }),
    prisma.report.create({
      data: {
        type: ReportType.POOR_QUALITY,
        status: ReportStatus.RESOLVED,
        description: 'Food quality was much worse than described',
        reporterId: regularUsers[1]?.id,
        reportedUserId: regularUsers[0]?.id,
        reviewedBy: adminUser.id,
        resolvedAt: new Date(),
        resolution: 'Contacted donor to improve food quality descriptions. Issue resolved.',
        metadata: {
          donationId: 'some-donation-id',
          qualityRating: 1
        }
      }
    }),
    prisma.report.create({
      data: {
        type: ReportType.SPAM,
        status: ReportStatus.DISMISSED,
        description: 'User is posting spam donations repeatedly',
        reporterId: regularUsers[2]?.id,
        reportedUserId: regularUsers[0]?.id,
        reviewedBy: adminUser.id,
        resolvedAt: new Date(),
        resolution: 'Investigation showed legitimate donations, not spam. Report dismissed.',
        metadata: {
          reportedDonations: ['donation-1', 'donation-2', 'donation-3']
        }
      }
    }),
    prisma.report.create({
      data: {
        type: ReportType.SAFETY_CONCERN,
        status: ReportStatus.PENDING,
        description: 'Unsafe pickup location - poorly lit area with safety concerns',
        reporterId: regularUsers[3]?.id,
        reportedUserId: regularUsers[0]?.id,
        metadata: {
          pickupLocation: '123 Dark Alley Street',
          safetyIssues: ['poor lighting', 'isolated location']
        }
      }
    })
  ]);

  // Create system notifications
  const notifications = await Promise.all([
    // System announcement for all users
    ...regularUsers.map(user => 
      prisma.notification.create({
        data: {
          userId: user.id,
          type: NotificationType.SYSTEM_ANNOUNCEMENT,
          priority: NotificationPriority.MEDIUM,
          title: 'Welcome to FoodShare Network!',
          message: 'Thank you for joining our community. Together, we can reduce food waste and help those in need.',
          isRead: false,
          metadata: {
            source: 'admin_broadcast',
            adminId: adminUser.id,
            broadcastType: 'welcome'
          }
        }
      })
    ),

    // Maintenance notification
    ...regularUsers.map(user => 
      prisma.notification.create({
        data: {
          userId: user.id,
          type: NotificationType.SYSTEM_ANNOUNCEMENT,
          priority: NotificationPriority.HIGH,
          title: 'Scheduled Maintenance',
          message: 'The platform will undergo maintenance on Sunday, 2 AM - 4 AM EST. Some features may be temporarily unavailable.',
          isRead: Math.random() > 0.5, // Randomly mark some as read
          metadata: {
            source: 'admin_maintenance',
            adminId: adminUser.id,
            maintenanceWindow: {
              start: '2024-02-11T07:00:00Z',
              end: '2024-02-11T09:00:00Z'
            }
          }
        }
      })
    ),

    // Feature announcement
    ...regularUsers.slice(0, 2).map(user => 
      prisma.notification.create({
        data: {
          userId: user.id,
          type: NotificationType.SYSTEM_ANNOUNCEMENT,
          priority: NotificationPriority.LOW,
          title: 'New Feature: Enhanced Search',
          message: 'We\'ve improved our search functionality! You can now filter donations by dietary preferences and distance.',
          isRead: false,
          metadata: {
            source: 'admin_feature_announcement',
            adminId: adminUser.id,
            featureVersion: '2.1.0'
          }
        }
      })
    )
  ]);

  // Create activity logs for admin actions
  const activityLogs = await Promise.all([
    prisma.activityLog.create({
      data: {
        userId: adminUser.id,
        action: 'USER_STATUS_UPDATED',
        description: `Updated user ${regularUsers[0]?.email}: verification status: PENDING → VERIFIED`,
        metadata: {
          targetUserId: regularUsers[0]?.id,
          changes: { verificationStatus: VerificationStatus.VERIFIED },
          previousValues: { verificationStatus: VerificationStatus.PENDING }
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser.id,
        action: 'REPORT_STATUS_UPDATED',
        description: `Updated report ${reports[2]?.id} status to RESOLVED`,
        metadata: {
          reportId: reports[2]?.id,
          oldStatus: ReportStatus.UNDER_REVIEW,
          newStatus: ReportStatus.RESOLVED,
          resolution: 'Contacted donor to improve food quality descriptions. Issue resolved.'
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser.id,
        action: 'BROADCAST_NOTIFICATION',
        description: 'Broadcasted notification: Scheduled Maintenance',
        metadata: {
          title: 'Scheduled Maintenance',
          type: 'warning',
          targetUsers: regularUsers.length,
          sent: regularUsers.length,
          failed: 0
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser.id,
        action: 'SYSTEM_SETTINGS_UPDATE',
        description: 'Updated system setting: maintenance_mode',
        metadata: {
          setting: 'maintenance_mode',
          oldValue: 'false',
          newValue: 'true'
        }
      }
    }),
    prisma.activityLog.create({
      data: {
        userId: adminUser.id,
        action: 'USER_EXPORT',
        description: 'Exported user data in CSV format',
        metadata: {
          exportType: 'users',
          format: 'csv',
          recordCount: regularUsers.length,
          filters: { isActive: true }
        }
      }
    })
  ]);

  // Create system settings
  const systemSettings = await Promise.all([
    prisma.systemSetting.create({
      data: {
        key: 'maintenance_mode',
        value: 'false',
        description: 'Enable/disable maintenance mode',
        category: 'system',
        dataType: 'boolean',
        isPublic: false,
        updatedBy: adminUser.id
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'max_donation_distance',
        value: '50',
        description: 'Maximum distance for donation search (in kilometers)',
        category: 'donations',
        dataType: 'number',
        isPublic: true,
        updatedBy: adminUser.id
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'auto_expire_donations',
        value: 'true',
        description: 'Automatically expire unclaimed donations',
        category: 'donations',
        dataType: 'boolean',
        isPublic: false,
        updatedBy: adminUser.id
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'donation_expiry_hours',
        value: '48',
        description: 'Hours after which unclaimed donations expire',
        category: 'donations',
        dataType: 'number',
        isPublic: true,
        updatedBy: adminUser.id
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'require_verification_for_claims',
        value: 'true',
        description: 'Require user verification before allowing claims',
        category: 'security',
        dataType: 'boolean',
        isPublic: false,
        updatedBy: adminUser.id
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'min_rating_for_donations',
        value: '3.0',
        description: 'Minimum user rating required to make donations',
        category: 'quality',
        dataType: 'number',
        isPublic: false,
        updatedBy: adminUser.id
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'platform_announcement',
        value: 'Welcome to FoodShare Network - Together we can reduce food waste!',
        description: 'Platform-wide announcement message',
        category: 'ui',
        dataType: 'string',
        isPublic: true,
        updatedBy: adminUser.id
      }
    }),
    prisma.systemSetting.create({
      data: {
        key: 'enable_social_features',
        value: 'true',
        description: 'Enable social features like following and community posts',
        category: 'features',
        dataType: 'boolean',
        isPublic: false,
        updatedBy: adminUser.id
      }
    })
  ]);

  // Create some verification documents for testing admin workflow
  const verificationDocuments = await Promise.all([
    prisma.verificationDocument.create({
      data: {
        userId: regularUsers[0]?.id,
        type: 'government_id',
        status: VerificationStatus.PENDING,
        documentUrl: 'https://example.com/docs/driver_license_1.jpg',
        uploadedAt: new Date(),
        metadata: {
          documentType: 'driver_license',
          expiryDate: '2026-12-31',
          issueDate: '2021-01-15'
        }
      }
    }),
    prisma.verificationDocument.create({
      data: {
        userId: regularUsers[1]?.id,
        type: 'organization_license',
        status: VerificationStatus.VERIFIED,
        documentUrl: 'https://example.com/docs/food_bank_license.pdf',
        uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        verifiedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        verifiedBy: adminUser.id,
        metadata: {
          documentType: 'food_bank_license',
          licenseNumber: 'FB-2023-001',
          expiryDate: '2024-12-31'
        }
      }
    }),
    prisma.verificationDocument.create({
      data: {
        userId: regularUsers[2]?.id,
        type: 'address_proof',
        status: VerificationStatus.REJECTED,
        documentUrl: 'https://example.com/docs/utility_bill.jpg',
        uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        verifiedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        verifiedBy: adminUser.id,
        rejectionReason: 'Document is not clear enough, please upload a higher quality image',
        metadata: {
          documentType: 'utility_bill',
          issueDate: '2024-01-01'
        }
      }
    })
  ]);

  console.log(`✅ Created admin data:`);
  console.log(`   📋 Reports: ${reports.length}`);
  console.log(`   📧 Notifications: ${notifications.length}`);
  console.log(`   📊 Activity Logs: ${activityLogs.length}`);
  console.log(`   ⚙️ System Settings: ${systemSettings.length}`);
  console.log(`   📄 Verification Documents: ${verificationDocuments.length}`);

  return { 
    reports, 
    notifications, 
    activityLogs, 
    systemSettings, 
    verificationDocuments 
  };
}
