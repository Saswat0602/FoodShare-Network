import { PrismaClient, AchievementType, BadgeType } from '@prisma/client';

const prisma = new PrismaClient();

export async function seedGamification() {
  console.log('🌱 Seeding gamification data for main users...');

  // Clear existing gamification data
  console.log('🧹 Clearing existing gamification data...');
  await prisma.achievement.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.streak.deleteMany();
  await prisma.impactStat.deleteMany();
  console.log('✅ Cleared existing gamification data');

  // Get the main users
  const sarah = await prisma.user.findUnique({
    where: { email: 'sarah.johnson@example.com' }
  });

  const foodBank = await prisma.user.findUnique({
    where: { email: 'info@communityfoodbank.org' }
  });

  const volunteer = await prisma.user.findUnique({
    where: { email: 'volunteer@foodshare.app' }
  });

  if (!sarah || !foodBank || !volunteer) {
    throw new Error('Required users not found for gamification seeding');
  }

  // Create achievements for Sarah (Donor)
  const sarahAchievements = await Promise.all([
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.DONATION_MILESTONE,
        title: 'First Donation',
        description: 'Made your first food donation',
        icon: 'gift',
        points: 10,
        metadata: { milestone: 1 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.DONATION_MILESTONE,
        title: 'Generous Donor',
        description: 'Made 10 donations',
        icon: 'gift',
        points: 25,
        metadata: { milestone: 10 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.DONATION_MILESTONE,
        title: 'Donation Master',
        description: 'Made 25 donations',
        icon: 'gift',
        points: 100,
        metadata: { milestone: 25 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.COMMUNITY_CONTRIBUTION,
        title: 'Community Helper',
        description: 'Helped 50 people through donations',
        icon: 'users',
        points: 75,
        metadata: { peopleHelped: 50 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.VOLUNTEER_HOURS,
        title: 'Volunteer Hero',
        description: 'Completed 10 volunteer hours',
        icon: 'heart',
        points: 100,
        metadata: { hours: 12.5 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.IMPACT_SCORE,
        title: 'Impact Maker',
        description: 'Reached an impact score of 8.0',
        icon: 'star',
        points: 200,
        metadata: { impactScore: 8.7 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.VERIFICATION_BADGE,
        title: 'Verified Member',
        description: 'Completed account verification',
        icon: 'shield',
        points: 50,
        metadata: { verification: true }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.SPECIAL_RECOGNITION,
        title: 'Carbon Savior',
        description: 'Saved 100kg of CO2 through food sharing',
        icon: 'leaf',
        points: 125,
        metadata: { carbonSaved: 150 }
      }
    })
  ]);

  // Create achievements for Food Bank (Charity)
  const foodBankAchievements = await Promise.all([
    prisma.achievement.create({
      data: {
        userId: foodBank.id,
        type: AchievementType.CLAIM_MILESTONE,
        title: 'First Claim',
        description: 'Received your first donation',
        icon: 'check-circle',
        points: 10,
        metadata: { milestone: 1 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: foodBank.id,
        type: AchievementType.CLAIM_MILESTONE,
        title: 'Active Recipient',
        description: 'Claimed 10 food items',
        icon: 'check-circle',
        points: 50,
        metadata: { milestone: 10 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: foodBank.id,
        type: AchievementType.CLAIM_MILESTONE,
        title: 'Claim Champion',
        description: 'Claimed 25 food items',
        icon: 'check-circle',
        points: 100,
        metadata: { milestone: 25 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: foodBank.id,
        type: AchievementType.COMMUNITY_CONTRIBUTION,
        title: 'Community Partner',
        description: 'Helped 100+ families',
        icon: 'users',
        points: 200,
        metadata: { families_helped: 150 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: foodBank.id,
        type: AchievementType.VOLUNTEER_HOURS,
        title: 'Volunteer Champion',
        description: 'Completed 40+ volunteer hours',
        icon: 'heart',
        points: 150,
        metadata: { hours: 45.0 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: foodBank.id,
        type: AchievementType.IMPACT_SCORE,
        title: 'High Impact',
        description: 'Reached an impact score of 9.0',
        icon: 'star',
        points: 250,
        metadata: { impactScore: 9.2 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: foodBank.id,
        type: AchievementType.VERIFICATION_BADGE,
        title: 'Verified Organization',
        description: 'Completed organization verification',
        icon: 'shield',
        points: 50,
        metadata: { verification: true }
      }
    })
  ]);

  // Create achievements for Volunteer
  const volunteerAchievements = await Promise.all([
    prisma.achievement.create({
      data: {
        userId: volunteer.id,
        type: AchievementType.VOLUNTEER_HOURS,
        title: 'Volunteer Champion',
        description: 'Completed 50+ volunteer hours',
        icon: 'heart',
        points: 150,
        metadata: { hours: 67.5 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: volunteer.id,
        type: AchievementType.COMMUNITY_CONTRIBUTION,
        title: 'Bridge Builder',
        description: 'Helped connect 30+ donations',
        icon: 'link',
        points: 75,
        metadata: { connections: 35 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: volunteer.id,
        type: AchievementType.IMPACT_SCORE,
        title: 'Community Impact',
        description: 'Reached an impact score of 7.0',
        icon: 'star',
        points: 150,
        metadata: { impactScore: 7.8 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: volunteer.id,
        type: AchievementType.VERIFICATION_BADGE,
        title: 'Verified Volunteer',
        description: 'Completed volunteer verification',
        icon: 'shield',
        points: 50,
        metadata: { verification: true }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: volunteer.id,
        type: AchievementType.SPECIAL_RECOGNITION,
        title: 'Dedication Award',
        description: 'Consistently volunteered for 3+ months',
        icon: 'trophy',
        points: 100,
        metadata: { duration: '3_months' }
      }
    })
  ]);

  // Create badges for Sarah
  const sarahBadges = await Promise.all([
    prisma.badge.create({
      data: {
        userId: sarah.id,
        type: BadgeType.FIRST_DONATION,
        title: 'First Donation',
        description: 'Started your food sharing journey',
        icon: 'gift',
        color: '#4CAF50'
      }
    }),
    prisma.badge.create({
      data: {
        userId: sarah.id,
        type: BadgeType.DONATION_MASTER,
        title: 'Donation Master',
        description: 'Consistent and generous donor',
        icon: 'crown',
        color: '#FFD700'
      }
    }),
    prisma.badge.create({
      data: {
        userId: sarah.id,
        type: BadgeType.VERIFIED_MEMBER,
        title: 'Verified Member',
        description: 'Trusted community member',
        icon: 'shield',
        color: '#4CAF50'
      }
    }),
    prisma.badge.create({
      data: {
        userId: sarah.id,
        type: BadgeType.CARBON_SAVIOR,
        title: 'Carbon Savior',
        description: 'Environmental impact champion',
        icon: 'leaf',
        color: '#8BC34A'
      }
    }),
    prisma.badge.create({
      data: {
        userId: sarah.id,
        type: BadgeType.COMMUNITY_LEADER,
        title: 'Community Leader',
        description: 'Inspires others to help',
        icon: 'users',
        color: '#9C27B0'
      }
    })
  ]);

  // Create badges for Food Bank
  const foodBankBadges = await Promise.all([
    prisma.badge.create({
      data: {
        userId: foodBank.id,
        type: BadgeType.VERIFIED_MEMBER,
        title: 'Verified Organization',
        description: 'Trusted community organization',
        icon: 'shield',
        color: '#4CAF50'
      }
    }),
    prisma.badge.create({
      data: {
        userId: foodBank.id,
        type: BadgeType.COMMUNITY_LEADER,
        title: 'Community Leader',
        description: 'Leading community food security',
        icon: 'users',
        color: '#9C27B0'
      }
    }),
    prisma.badge.create({
      data: {
        userId: foodBank.id,
        type: BadgeType.CLAIM_CHAMPION,
        title: 'Claim Champion',
        description: 'Active food recipient',
        icon: 'check-circle',
        color: '#2196F3'
      }
    }),
    prisma.badge.create({
      data: {
        userId: foodBank.id,
        type: BadgeType.TRUSTED_PARTNER,
        title: 'Trusted Partner',
        description: 'Reliable community partner',
        icon: 'handshake-o',
        color: '#607D8B'
      }
    })
  ]);

  // Create badges for Volunteer
  const volunteerBadges = await Promise.all([
    prisma.badge.create({
      data: {
        userId: volunteer.id,
        type: BadgeType.VOLUNTEER_HERO,
        title: 'Volunteer Hero',
        description: 'Dedicated community volunteer',
        icon: 'heart',
        color: '#E91E63'
      }
    }),
    prisma.badge.create({
      data: {
        userId: volunteer.id,
        type: BadgeType.TRUSTED_PARTNER,
        title: 'Trusted Partner',
        description: 'Reliable community partner',
        icon: 'handshake-o',
        color: '#607D8B'
      }
    }),
    prisma.badge.create({
      data: {
        userId: volunteer.id,
        type: BadgeType.STREAK_KEEPER,
        title: 'Streak Keeper',
        description: 'Maintains consistent activity',
        icon: 'fire',
        color: '#FF5722'
      }
    }),
    prisma.badge.create({
      data: {
        userId: volunteer.id,
        type: BadgeType.VERIFIED_MEMBER,
        title: 'Verified Volunteer',
        description: 'Trusted community volunteer',
        icon: 'shield',
        color: '#4CAF50'
      }
    })
  ]);

  // Create streaks for users
  const streaks = await Promise.all([
    // Sarah's donation streak
    prisma.streak.create({
      data: {
        userId: sarah.id,
        type: 'donation',
        currentStreak: 7,
        longestStreak: 15,
        lastActivityDate: new Date(),
        startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30 days ago
      }
    }),
    // Food Bank's claim streak
    prisma.streak.create({
      data: {
        userId: foodBank.id,
        type: 'claim',
        currentStreak: 5,
        longestStreak: 12,
        lastActivityDate: new Date(),
        startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000) // 45 days ago
      }
    }),
    // Volunteer's volunteer streak
    prisma.streak.create({
      data: {
        userId: volunteer.id,
        type: 'volunteer',
        currentStreak: 10,
        longestStreak: 20,
        lastActivityDate: new Date(),
        startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) // 60 days ago
      }
    })
  ]);

  // Create impact stats for the last 30 days
  const impactStats = await Promise.all([
    // Sarah's impact stats
    prisma.impactStat.create({
      data: {
        userId: sarah.id,
        date: new Date(),
        donationsMade: 5,
        donationsReceived: 0,
        claimsMade: 0,
        claimsReceived: 0,
        volunteerHours: 2.5,
        carbonSaved: 25.5,
        moneySaved: 127.50,
        peopleHelped: 15
      }
    }),
    // Food Bank's impact stats
    prisma.impactStat.create({
      data: {
        userId: foodBank.id,
        date: new Date(),
        donationsMade: 0,
        donationsReceived: 8,
        claimsMade: 8,
        claimsReceived: 8,
        volunteerHours: 5.0,
        carbonSaved: 40.0,
        moneySaved: 200.00,
        peopleHelped: 32
      }
    }),
    // Volunteer's impact stats
    prisma.impactStat.create({
      data: {
        userId: volunteer.id,
        date: new Date(),
        donationsMade: 0,
        donationsReceived: 0,
        claimsMade: 0,
        claimsReceived: 0,
        volunteerHours: 8.5,
        carbonSaved: 15.0,
        moneySaved: 75.00,
        peopleHelped: 12
      }
    })
  ]);

  const totalAchievements = sarahAchievements.length + foodBankAchievements.length + volunteerAchievements.length;
  const totalBadges = sarahBadges.length + foodBankBadges.length + volunteerBadges.length;
  const totalStreaks = streaks.length;
  const totalImpactStats = impactStats.length;

  console.log(`✅ Created gamification data for main users:`);
  console.log(`   🏆 Achievements: ${totalAchievements}`);
  console.log(`   🏅 Badges: ${totalBadges}`);
  console.log(`   🔥 Streaks: ${totalStreaks}`);
  console.log(`   📊 Impact Stats: ${totalImpactStats}`);
  console.log('');
  console.log(`👤 Sarah Johnson (Donor): ${sarahAchievements.length} achievements, ${sarahBadges.length} badges`);
  console.log(`🏢 Community Food Bank (Charity): ${foodBankAchievements.length} achievements, ${foodBankBadges.length} badges`);
  console.log(`❤️ Emma Rodriguez (Volunteer): ${volunteerAchievements.length} achievements, ${volunteerBadges.length} badges`);
}

// Run the seed function if this file is executed directly
if (require.main === module) {
  seedGamification()
    .catch((e) => {
      console.error('❌ Error seeding gamification data:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
} 