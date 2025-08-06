import { PrismaClient, AchievementType, BadgeType } from '@prisma/client';

export async function seedAchievements(prisma: PrismaClient, users: any[]) {
  console.log('🏆 Seeding achievements and badges...');

  const sarah = users.find(u => u.email === 'sarah.johnson@example.com');
  const foodBank = users.find(u => u.email === 'info@communityfoodbank.org');
  const volunteer = users.find(u => u.email === 'volunteer@foodshare.app');

  if (!sarah || !foodBank || !volunteer) {
    throw new Error('Required users not found for achievements seeding');
  }

  // Create achievements for Sarah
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
        icon: 'heart',
        points: 50,
        metadata: { milestone: 10 }
      }
    }),
    prisma.achievement.create({
      data: {
        userId: sarah.id,
        type: AchievementType.COMMUNITY_CONTRIBUTION,
        title: 'Community Hero',
        description: 'Helped 20+ families',
        icon: 'star',
        points: 100,
        metadata: { families_helped: 25 }
      }
    })
  ]);

  // Create achievements for Food Bank
  const foodBankAchievements = await Promise.all([
    prisma.achievement.create({
      data: {
        userId: foodBank.id,
        type: AchievementType.CLAIM_MILESTONE,
        title: 'First Claim',
        description: 'Received your first donation',
        icon: 'handshake',
        points: 10,
        metadata: { milestone: 1 }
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
        icon: 'clock',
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
        description: 'Consistent food donor',
        icon: 'trophy',
        color: '#FF9800'
      }
    }),
    prisma.badge.create({
      data: {
        userId: sarah.id,
        type: BadgeType.VERIFIED_MEMBER,
        title: 'Verified Member',
        description: 'Identity verified',
        icon: 'shield-check',
        color: '#2196F3'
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
        description: 'Organization verified',
        icon: 'building',
        color: '#2196F3'
      }
    }),
    prisma.badge.create({
      data: {
        userId: foodBank.id,
        type: BadgeType.COMMUNITY_LEADER,
        title: 'Community Leader',
        description: 'Leading community food security',
        icon: 'star',
        color: '#9C27B0'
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
        icon: 'handshake',
        color: '#4CAF50'
      }
    })
  ]);

  const totalAchievements = sarahAchievements.length + foodBankAchievements.length + volunteerAchievements.length;
  const totalBadges = sarahBadges.length + foodBankBadges.length + volunteerBadges.length;

  console.log(`✅ Created ${totalAchievements} achievements and ${totalBadges} badges`);
  return { achievements: [...sarahAchievements, ...foodBankAchievements, ...volunteerAchievements], badges: [...sarahBadges, ...foodBankBadges, ...volunteerBadges] };
} 