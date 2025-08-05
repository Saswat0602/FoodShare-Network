import { PrismaClient, UserRole, UserType, FoodCategory, DonationUrgency, DonationStatus, ClaimStatus, PickupStatus, RatingType, NotificationType, ReportType, ReportStatus, VerificationStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await prisma.$transaction([
    prisma.pickupLog.deleteMany(),
    prisma.pickupLocation.deleteMany(),
    prisma.pickupAssignment.deleteMany(),
    prisma.rating.deleteMany(),
    prisma.claim.deleteMany(),
    prisma.donationImage.deleteMany(),
    prisma.donation.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.notificationSettings.deleteMany(),
    prisma.report.deleteMany(),
    prisma.activityLog.deleteMany(),
    prisma.verificationDocument.deleteMany(),
    prisma.refreshToken.deleteMany(),
    prisma.passwordReset.deleteMany(),
    prisma.savedSearch.deleteMany(),
    prisma.address.deleteMany(),
    prisma.userProfile.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  console.log('🧹 Cleared existing data');

  // Create admin users
  const adminUsers = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@foodshare.app',
        password: await bcrypt.hash('admin123', 12),
        role: UserRole.ADMIN,
        userType: UserType.INDIVIDUAL,
        isActive: true,
        isVerified: true,
        verificationStatus: VerificationStatus.VERIFIED,
        profile: {
          create: {
            firstName: 'Admin',
            lastName: 'User',
            displayName: 'System Administrator',
            bio: 'System administrator for FoodShare Network',
            totalDonations: 0,
            totalClaims: 0,
            totalVolunteerHours: 0,
            impactScore: 0,
            averageRating: 0,
            totalRatings: 0,
          },
        },
        addresses: {
          create: {
            type: 'primary',
            label: 'Office',
            street: '123 Admin Street',
            city: 'New York',
            state: 'NY',
            country: 'USA',
            postalCode: '10001',
            latitude: 40.7128,
            longitude: -74.0060,
            isDefault: true,
          },
        },
      },
      include: { profile: true, addresses: true },
    }),
    prisma.user.create({
      data: {
        email: 'superadmin@foodshare.app',
        password: await bcrypt.hash('super123', 12),
        role: UserRole.ADMIN,
        userType: UserType.INDIVIDUAL,
        isActive: true,
        isVerified: true,
        verificationStatus: VerificationStatus.VERIFIED,
        profile: {
          create: {
            firstName: 'Super',
            lastName: 'Admin',
            displayName: 'Super Administrator',
            bio: 'Super administrator with full system access',
            totalDonations: 0,
            totalClaims: 0,
            totalVolunteerHours: 0,
            impactScore: 0,
            averageRating: 0,
            totalRatings: 0,
          },
        },
        addresses: {
          create: {
            type: 'primary',
            label: 'HQ',
            street: '456 Super Admin Ave',
            city: 'Los Angeles',
            state: 'CA',
            country: 'USA',
            postalCode: '90210',
            latitude: 34.0522,
            longitude: -118.2437,
            isDefault: true,
          },
        },
      },
      include: { profile: true, addresses: true },
    }),
  ]);

  console.log('👑 Created admin users');

  // Create regular users (10 users)
  const userTypes = [UserType.INDIVIDUAL, UserType.RESTAURANT, UserType.HOTEL, UserType.GROCERY_STORE, UserType.CATERING_SERVICE, UserType.CHARITY_ORGANIZATION, UserType.NGO, UserType.COMMUNITY_CENTER, UserType.FOOD_BANK, UserType.SOCIAL_WORKER];
  const roles = [UserRole.DONOR, UserRole.CHARITY, UserRole.VOLUNTEER];
  
  const regularUsers = await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const userType = userTypes[i % userTypes.length];
      const role = roles[i % roles.length];
      const isDonor = role === UserRole.DONOR;
      const isCharity = role === UserRole.CHARITY;
      
      return prisma.user.create({
        data: {
          email: `user${i + 1}@foodshare.app`,
          password: await bcrypt.hash('password123', 12),
          role,
          userType,
          isActive: true,
          isVerified: true,
          verificationStatus: VerificationStatus.VERIFIED,
          profile: {
            create: {
              firstName: `User${i + 1}`,
              lastName: `Test${i + 1}`,
              displayName: `${userType} User ${i + 1}`,
              bio: `Sample ${userType.toLowerCase()} user for testing`,
              organizationName: isCharity ? `Test ${userType} ${i + 1}` : null,
              serviceRadius: 10.0,
              canReceiveDonations: isCharity || role === UserRole.VOLUNTEER,
              canMakeDonations: isDonor,
              canVolunteer: role === UserRole.VOLUNTEER,
              preferredDonationTypes: ['free', 'paid'],
              maxPickupDistance: 20.0,
              vehicleType: role === UserRole.VOLUNTEER ? 'car' : null,
              totalDonations: isDonor ? Math.floor(Math.random() * 50) : 0,
              totalClaims: isCharity ? Math.floor(Math.random() * 30) : 0,
              totalVolunteerHours: role === UserRole.VOLUNTEER ? Math.floor(Math.random() * 100) : 0,
              impactScore: Math.floor(Math.random() * 1000),
              averageRating: 4.0 + Math.random(),
              totalRatings: Math.floor(Math.random() * 50),
            },
          },
          addresses: {
            create: {
              type: 'primary',
              label: 'Main',
              street: `${100 + i} Test Street`,
              city: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'][i % 5],
              state: ['NY', 'CA', 'IL', 'TX', 'AZ'][i % 5],
              country: 'USA',
              postalCode: `${10000 + i}`,
              latitude: 40.7128 + (Math.random() - 0.5) * 0.1,
              longitude: -74.0060 + (Math.random() - 0.5) * 0.1,
              isDefault: true,
            },
          },
        },
        include: { profile: true, addresses: true },
      });
    })
  );

  console.log('👥 Created regular users');

  // Create donations (10 donations)
  const categories = Object.values(FoodCategory);
  const urgencies = Object.values(DonationUrgency);
  
  const donations = await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const donor = regularUsers[i % regularUsers.length];
      const category = categories[i % categories.length];
      const urgency = urgencies[i % urgencies.length];
      const isFree = Math.random() > 0.3; // 70% free donations
      
      return prisma.donation.create({
        data: {
          donorId: donor.id,
          title: `Sample ${category.replace('_', ' ')} Donation ${i + 1}`,
          description: `Fresh ${category.toLowerCase().replace('_', ' ')} available for pickup`,
          category,
          subcategory: `Subcategory ${i + 1}`,
          quantity: Math.floor(Math.random() * 50) + 10,
          unit: ['kg', 'pieces', 'servings', 'boxes'][i % 4],
          estimatedServings: Math.floor(Math.random() * 100) + 20,
          expiryDate: new Date(Date.now() + (Math.random() * 7 + 1) * 24 * 60 * 60 * 1000),
          bestBefore: new Date(Date.now() + (Math.random() * 3 + 1) * 24 * 60 * 60 * 1000),
          freshness: ['fresh', 'good', 'fair'][i % 3],
          allergens: ['nuts', 'dairy', 'gluten'].slice(0, i % 3),
          dietaryInfo: ['vegetarian', 'vegan', 'gluten-free'].slice(0, i % 3),
          ingredients: `Sample ingredients for donation ${i + 1}`,
          addressId: donor.addresses[0].id,
          pickupInstructions: `Call before pickup. Available at ${donor.profile?.displayName || 'Donor'}`,
          availableFrom: new Date(),
          availableUntil: new Date(Date.now() + (Math.random() * 3 + 1) * 24 * 60 * 60 * 1000),
          status: DonationStatus.ACTIVE,
          urgency,
          isPublic: true,
          requiresTransport: Math.random() > 0.7,
          requiresRefrigeration: Math.random() > 0.6,
          isFree,
          price: isFree ? null : Math.floor(Math.random() * 50) + 5,
          currency: 'USD',
          paymentMethod: isFree ? null : ['cash', 'card', 'online'][i % 3],
          negotiable: !isFree && Math.random() > 0.5,
          targetRecipients: ['individuals', 'ngos', 'charities'],
          priorityRecipients: ['social_workers', 'food_banks'],
          viewCount: Math.floor(Math.random() * 100),
          claimCount: Math.floor(Math.random() * 5),
          publishedAt: new Date(),
        },
        include: { images: true },
      });
    })
  );

  console.log('🍎 Created donations');

  // Create donation images
  await Promise.all(
    donations.map((donation, i) =>
      prisma.donationImage.create({
        data: {
          donationId: donation.id,
          imageUrl: `https://example.com/images/donation-${i + 1}.jpg`,
          thumbnailUrl: `https://example.com/images/donation-${i + 1}-thumb.jpg`,
          altText: `Image for ${donation.title}`,
          order: 0,
        },
      })
    )
  );

  console.log('📸 Created donation images');

  // Create claims (10 claims)
  const claims = await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const donation = donations[i % donations.length];
      const claimant = regularUsers.filter(u => u.role === UserRole.CHARITY || u.role === UserRole.VOLUNTEER)[i % 5];
      
      return prisma.claim.create({
        data: {
          donationId: donation.id,
          claimantId: claimant.id,
          status: [ClaimStatus.PENDING, ClaimStatus.CONFIRMED, ClaimStatus.SCHEDULED][i % 3],
          requestedQuantity: donation.quantity * (0.5 + Math.random() * 0.5),
          confirmedQuantity: donation.quantity * (0.5 + Math.random() * 0.5),
          preferredPickupTime: new Date(Date.now() + (Math.random() * 2 + 1) * 24 * 60 * 60 * 1000),
          scheduledPickupTime: new Date(Date.now() + (Math.random() * 2 + 1) * 24 * 60 * 60 * 1000),
          requirements: `Special requirements for claim ${i + 1}`,
          notes: `Notes for claim ${i + 1}`,
          confirmedAt: i % 2 === 0 ? new Date() : null,
          completedAt: i % 3 === 0 ? new Date() : null,
        },
      });
    })
  );

  console.log('📋 Created claims');

  // Create pickup assignments
  const pickupAssignments = await Promise.all(
    claims.map((claim, i) => {
      const volunteer = regularUsers.find(u => u.role === UserRole.VOLUNTEER);
      return prisma.pickupAssignment.create({
        data: {
          claimId: claim.id,
          volunteerId: volunteer?.id || null,
          status: [PickupStatus.ASSIGNED, PickupStatus.ACCEPTED, PickupStatus.EN_ROUTE][i % 3],
          estimatedDistance: Math.floor(Math.random() * 20) + 5,
          estimatedDuration: Math.floor(Math.random() * 60) + 30,
          compensation: Math.floor(Math.random() * 50) + 10,
          compensationType: ['fixed', 'per_km', 'hourly'][i % 3],
          assignedAt: new Date(),
          acceptedAt: i % 2 === 0 ? new Date() : null,
          startedAt: i % 3 === 0 ? new Date() : null,
          completedAt: i % 4 === 0 ? new Date() : null,
        },
      });
    })
  );

  console.log('🚚 Created pickup assignments');

  // Create pickup locations
  await Promise.all(
    pickupAssignments.map((assignment, i) =>
      prisma.pickupLocation.create({
        data: {
          pickupAssignmentId: assignment.id,
          addressId: regularUsers[i % regularUsers.length].addresses[0].id,
          type: 'pickup',
          order: 1,
          estimatedArrival: new Date(Date.now() + (Math.random() * 2 + 1) * 60 * 60 * 1000),
          actualArrival: i % 2 === 0 ? new Date() : null,
          notes: `Pickup location notes for assignment ${i + 1}`,
        },
      })
    )
  );

  console.log('📍 Created pickup locations');

  // Create ratings (10 ratings)
  const ratings = await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const fromUser = regularUsers[i % regularUsers.length];
      const toUser = regularUsers[(i + 1) % regularUsers.length];
      const donation = donations[i % donations.length];
      const claim = claims[i % claims.length];
      
      return prisma.rating.create({
        data: {
          fromUserId: fromUser.id,
          toUserId: toUser.id,
          donationId: donation.id,
          claimId: claim.id,
          type: [RatingType.DONATION_QUALITY, RatingType.PICKUP_SERVICE, RatingType.OVERALL_EXPERIENCE][i % 3],
          score: Math.floor(Math.random() * 3) + 3, // 3-5 stars
          review: `Great experience with ${toUser.profile?.displayName || 'User'}. Highly recommended!`,
          criteria: {
            punctuality: Math.floor(Math.random() * 3) + 3,
            quality: Math.floor(Math.random() * 3) + 3,
            communication: Math.floor(Math.random() * 3) + 3,
          },
          isPublic: true,
        },
      });
    })
  );

  console.log('⭐ Created ratings');

  // Create notifications (10 notifications)
  const notificationTypes = Object.values(NotificationType);
  
  await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const user = regularUsers[i % regularUsers.length];
      const type = notificationTypes[i % notificationTypes.length];
      
      return prisma.notification.create({
        data: {
          userId: user.id,
          type,
          title: `Sample ${type.replace('_', ' ')} Notification`,
          message: `This is a sample ${type.toLowerCase().replace('_', ' ')} notification for testing purposes.`,
          data: { sample: true, index: i },
          isRead: i % 2 === 0,
          isPushed: i % 3 === 0,
          scheduledFor: i % 2 === 0 ? new Date() : null,
        },
      });
    })
  );

  console.log('🔔 Created notifications');

  // Create notification settings for all users
  await Promise.all(
    [...adminUsers, ...regularUsers].map(user =>
      prisma.notificationSettings.create({
        data: {
          userId: user.id,
          pushEnabled: true,
          pushTokens: ['sample-fcm-token'],
          emailEnabled: true,
          emailFrequency: 'immediate',
          smsEnabled: false,
          newDonations: true,
          pickupReminders: true,
          ratings: true,
          systemMessages: true,
          marketing: false,
          quietHoursEnabled: false,
        },
      })
    )
  );

  console.log('⚙️ Created notification settings');

  // Create reports (10 reports)
  const reportTypes = Object.values(ReportType);
  
  await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const reporter = regularUsers[i % regularUsers.length];
      const reportedUser = regularUsers[(i + 1) % regularUsers.length];
      const type = reportTypes[i % reportTypes.length];
      
      return prisma.report.create({
        data: {
          reporterId: reporter.id,
          reportedUserId: reportedUser.id,
          type,
          title: `Sample ${type.replace('_', ' ')} Report`,
          description: `This is a sample ${type.toLowerCase().replace('_', ' ')} report for testing purposes.`,
          evidence: [`https://example.com/evidence-${i + 1}.jpg`],
          status: [ReportStatus.PENDING, ReportStatus.UNDER_REVIEW, ReportStatus.RESOLVED][i % 3],
          resolvedBy: i % 3 === 2 ? adminUsers[0].id : null,
          resolvedAt: i % 3 === 2 ? new Date() : null,
          resolution: i % 3 === 2 ? 'Issue resolved after investigation' : null,
        },
      });
    })
  );

  console.log('🚨 Created reports');

  // Create activity logs (10 logs)
  await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const user = regularUsers[i % regularUsers.length];
      const entities = ['donation', 'claim', 'user', 'rating'];
      const actions = ['created', 'updated', 'viewed', 'deleted'];
      
      return prisma.activityLog.create({
        data: {
          userId: user.id,
          entity: entities[i % entities.length],
          entityId: `sample-entity-${i + 1}`,
          action: actions[i % actions.length],
          ipAddress: `192.168.1.${i + 1}`,
          userAgent: 'Mozilla/5.0 (Sample Browser)',
          metadata: { sample: true, index: i },
        },
      });
    })
  );

  console.log('📊 Created activity logs');

  // Create verification documents (10 documents)
  await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const user = regularUsers[i % regularUsers.length];
      const documentTypes = ['business_license', 'charity_registration', 'id_proof'];
      
      return prisma.verificationDocument.create({
        data: {
          userId: user.id,
          documentType: documentTypes[i % documentTypes.length],
          documentUrl: `https://example.com/documents/doc-${i + 1}.pdf`,
          documentNumber: `DOC-${String(i + 1).padStart(6, '0')}`,
          status: [VerificationStatus.PENDING, VerificationStatus.VERIFIED, VerificationStatus.REJECTED][i % 3],
          reviewedBy: i % 3 === 1 ? adminUsers[0].id : null,
          reviewedAt: i % 3 === 1 ? new Date() : null,
          reviewNotes: i % 3 === 1 ? 'Document verified successfully' : null,
          expiresAt: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        },
      });
    })
  );

  console.log('📄 Created verification documents');

  // Create saved searches (10 searches)
  await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const user = regularUsers[i % regularUsers.length];
      
      return prisma.savedSearch.create({
        data: {
          userId: user.id,
          name: `Saved Search ${i + 1}`,
          searchQuery: {
            category: ['FRUITS_VEGETABLES', 'BAKERY_ITEMS', 'DAIRY_PRODUCTS'][i % 3],
            urgency: ['LOW', 'MEDIUM', 'HIGH'][i % 3],
            radius: 10,
            latitude: 40.7128,
            longitude: -74.0060,
          },
          isActive: true,
          notifyOnMatch: i % 2 === 0,
        },
      });
    })
  );

  console.log('🔍 Created saved searches');

  // Create pickup logs (10 logs)
  await Promise.all(
    Array.from({ length: 10 }, async (_, i) => {
      const claim = claims[i % claims.length];
      const assignment = pickupAssignments[i % pickupAssignments.length];
      const verifier = regularUsers.find(u => u.role === UserRole.VOLUNTEER) || regularUsers[0];
      
      return prisma.pickupLog.create({
        data: {
          claimId: claim.id,
          pickupAssignmentId: assignment.id,
          verifiedBy: verifier.id,
          verificationPhotos: [`https://example.com/photos/pickup-${i + 1}.jpg`],
          actualQuantity: Math.floor(Math.random() * 50) + 10,
          qualityRating: Math.floor(Math.random() * 3) + 3,
          condition: ['excellent', 'good', 'fair'][i % 3],
          latitude: 40.7128 + (Math.random() - 0.5) * 0.01,
          longitude: -74.0060 + (Math.random() - 0.5) * 0.01,
          notes: `Pickup verification notes for log ${i + 1}`,
          issues: i % 3 === 0 ? 'Minor packaging issue' : null,
          donorSignature: `data:image/png;base64,sample-signature-${i + 1}`,
          recipientSignature: `data:image/png;base64,sample-signature-${i + 1}`,
        },
      });
    })
  );

  console.log('📝 Created pickup logs');

  console.log('✅ Database seeding completed successfully!');
  console.log('');
  console.log('📊 Seeded Data Summary:');
  console.log('👑 Admin Users: 2');
  console.log('👥 Regular Users: 10');
  console.log('🍎 Donations: 10');
  console.log('📸 Donation Images: 10');
  console.log('📋 Claims: 10');
  console.log('🚚 Pickup Assignments: 10');
  console.log('📍 Pickup Locations: 10');
  console.log('⭐ Ratings: 10');
  console.log('🔔 Notifications: 10');
  console.log('⚙️ Notification Settings: 12');
  console.log('🚨 Reports: 10');
  console.log('📊 Activity Logs: 10');
  console.log('📄 Verification Documents: 10');
  console.log('🔍 Saved Searches: 10');
  console.log('📝 Pickup Logs: 10');
  console.log('');
  console.log('🌐 Access your application:');
  console.log('   API: http://localhost:5000');
  console.log('   Swagger: http://localhost:5000/api');
  console.log('   Adminer: http://localhost:8081');
  console.log('');
  console.log('🔑 Login Credentials:');
  console.log('   Admin: admin@foodshare.app / admin123');
  console.log('   Super Admin: superadmin@foodshare.app / super123');
  console.log('   Users: user1@foodshare.app to user10@foodshare.app / password123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 