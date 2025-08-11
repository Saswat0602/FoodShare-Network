import { PrismaClient } from '@prisma/client';
import { seedUsers } from './seeds/users.seed';
import { seedDonations } from './seeds/donations.seed';
import { seedClaims } from './seeds/claims.seed';
import { seedAchievements } from './seeds/achievements.seed';
import { seedImpactStats } from './seeds/impact.seed';
import { seedSocialConnections } from './seeds/social.seed';
import { seedAdminData } from './seeds/admin.seed';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive database seed...');

  // Clear existing data in reverse dependency order
  console.log('🧹 Clearing existing data...');
  await prisma.activityLog.deleteMany();
  await prisma.systemSetting.deleteMany();
  await prisma.verificationDocument.deleteMany();
  await prisma.report.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.userFollow.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.streak.deleteMany();
  await prisma.impactStat.deleteMany();
  await prisma.userPreferences.deleteMany();
  await prisma.dietaryPreference.deleteMany();
  await prisma.pickupLog.deleteMany();
  await prisma.pickupLocation.deleteMany();
  await prisma.pickupAssignment.deleteMany();
  await prisma.claim.deleteMany();
  await prisma.donationImage.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.address.deleteMany();
  await prisma.userProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ Data cleared successfully');

  // Seed data in dependency order
  const users = await seedUsers(prisma);
  const donations = await seedDonations(prisma, users);
  const claims = await seedClaims(prisma, users, donations);
  const { achievements, badges } = await seedAchievements(prisma, users);
  const { streaks, impactStats } = await seedImpactStats(prisma, users);
  const { socialConnections, ratings } = await seedSocialConnections(prisma, users, donations, claims);
  const { reports, notifications, activityLogs, systemSettings, verificationDocuments } = await seedAdminData(prisma, users);

  console.log('🎉 Database seeded successfully!');
  console.log('');
  console.log('📊 Seeded Data Summary:');
  console.log(`👤 Users: ${users.length}`);
  console.log(`🍎 Donations: ${donations.length}`);
  console.log(`📋 Claims: ${claims.length}`);
  console.log(`🏆 Achievements: ${achievements.length}`);
  console.log(`🏅 Badges: ${badges.length}`);
  console.log(`📈 Streaks: ${streaks.length}`);
  console.log(`📊 Impact Stats: ${impactStats.length}`);
  console.log(`🤝 Social Connections: ${socialConnections.length}`);
  console.log(`⭐ Ratings: ${ratings.length}`);
  console.log(`📋 Reports: ${reports.length}`);
  console.log(`📧 Notifications: ${notifications.length}`);
  console.log(`📊 Activity Logs: ${activityLogs.length}`);
  console.log(`⚙️ System Settings: ${systemSettings.length}`);
  console.log(`📄 Verification Documents: ${verificationDocuments?.length || 0}`);
  console.log('');
  console.log('👤 Test Users Created:');
  console.log('   - Sarah Johnson (sarah.johnson@example.com) - Active Donor');
  console.log('   - Community Food Bank (info@communityfoodbank.org) - Active Recipient');
  console.log('   - Admin User (admin@foodshare.app) - System Administrator');
  console.log('   - Emma Rodriguez (volunteer@foodshare.app) - Dedicated Volunteer');
  console.log('🔑 Password for all users: password123');
  console.log('');
  console.log('🌐 Access your application:');
  console.log('   API: http://localhost:5500');
  console.log('   Swagger: http://localhost:5500/api');
  console.log('   Adminer: http://localhost:8082');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 