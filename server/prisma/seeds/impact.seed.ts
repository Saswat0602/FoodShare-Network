import { PrismaClient } from '@prisma/client';

export async function seedImpactStats(prisma: PrismaClient, users: any[]) {
  console.log('📊 Seeding impact stats and streaks...');

  const sarah = users.find(u => u.email === 'sarah.johnson@example.com');
  const foodBank = users.find(u => u.email === 'info@communityfoodbank.org');
  const volunteer = users.find(u => u.email === 'volunteer@foodshare.app');

  if (!sarah || !foodBank || !volunteer) {
    throw new Error('Required users not found for impact stats seeding');
  }

  // Create streaks
  const streaks = await Promise.all([
    prisma.streak.create({
      data: {
        userId: sarah.id,
        type: 'donation',
        currentStreak: 5,
        longestStreak: 12,
        lastActivityDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
      }
    }),
    prisma.streak.create({
      data: {
        userId: foodBank.id,
        type: 'claim',
        currentStreak: 3,
        longestStreak: 8,
        lastActivityDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    }),
    prisma.streak.create({
      data: {
        userId: volunteer.id,
        type: 'volunteer',
        currentStreak: 7,
        longestStreak: 15,
        lastActivityDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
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
        donationsMade: 45,
        donationsReceived: 0,
        claimsMade: 0,
        claimsReceived: 0,
        volunteerHours: 12.5,
        carbonSaved: 67.5, // kg CO2
        moneySaved: 0,
        peopleHelped: 89
      }
    }),

    // Food Bank's impact stats
    prisma.impactStat.create({
      data: {
        userId: foodBank.id,
        date: new Date(),
        donationsMade: 0,
        donationsReceived: 38,
        claimsMade: 38,
        claimsReceived: 0,
        volunteerHours: 45.0,
        carbonSaved: 0,
        moneySaved: 2850.0, // $2850 saved
        peopleHelped: 456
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
        volunteerHours: 67.5,
        carbonSaved: 45.2, // kg CO2
        moneySaved: 0,
        peopleHelped: 234
      }
    }),

    // Historical data for Sarah (last 7 days)
    ...Array.from({ length: 7 }, (_, i) => 
      prisma.impactStat.create({
        data: {
          userId: sarah.id,
          date: new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000),
          donationsMade: Math.floor(Math.random() * 3) + 1,
          donationsReceived: 0,
          claimsMade: 0,
          claimsReceived: 0,
          volunteerHours: Math.random() * 2,
          carbonSaved: Math.random() * 5 + 2,
          moneySaved: 0,
          peopleHelped: Math.floor(Math.random() * 10) + 5
        }
      })
    ),

    // Historical data for Food Bank (last 7 days)
    ...Array.from({ length: 7 }, (_, i) => 
      prisma.impactStat.create({
        data: {
          userId: foodBank.id,
          date: new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000),
          donationsMade: 0,
          donationsReceived: Math.floor(Math.random() * 5) + 2,
          claimsMade: Math.floor(Math.random() * 5) + 2,
          claimsReceived: 0,
          volunteerHours: Math.random() * 8 + 4,
          carbonSaved: 0,
          moneySaved: Math.random() * 200 + 100,
          peopleHelped: Math.floor(Math.random() * 50) + 20
        }
      })
    ),

    // Historical data for Volunteer (last 7 days)
    ...Array.from({ length: 7 }, (_, i) => 
      prisma.impactStat.create({
        data: {
          userId: volunteer.id,
          date: new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000),
          donationsMade: 0,
          donationsReceived: 0,
          claimsMade: 0,
          claimsReceived: 0,
          volunteerHours: Math.random() * 4 + 2,
          carbonSaved: Math.random() * 3 + 1,
          moneySaved: 0,
          peopleHelped: Math.floor(Math.random() * 15) + 8
        }
      })
    )
  ]);

  console.log(`✅ Created ${streaks.length} streaks and ${impactStats.length} impact stats`);
  return { streaks, impactStats };
} 