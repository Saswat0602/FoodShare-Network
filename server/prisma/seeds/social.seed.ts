import { PrismaClient, RatingType } from '@prisma/client';

export async function seedSocialConnections(prisma: PrismaClient, users: any[], donations: any[], claims: any[]) {
  console.log('🤝 Seeding social connections and ratings...');

  const sarah = users.find(u => u.email === 'sarah.johnson@example.com');
  const foodBank = users.find(u => u.email === 'info@communityfoodbank.org');
  const volunteer = users.find(u => u.email === 'volunteer@foodshare.app');

  if (!sarah || !foodBank || !volunteer) {
    throw new Error('Required users not found for social connections seeding');
  }

  // Create social connections
  const socialConnections = await Promise.all([
    // Food Bank follows Sarah
    prisma.userFollow.create({
      data: {
        followerId: foodBank.id,
        followingId: sarah.id
      }
    }),
    // Volunteer follows both Sarah and Food Bank
    prisma.userFollow.create({
      data: {
        followerId: volunteer.id,
        followingId: sarah.id
      }
    }),
    prisma.userFollow.create({
      data: {
        followerId: volunteer.id,
        followingId: foodBank.id
      }
    }),
    // Sarah follows Food Bank
    prisma.userFollow.create({
      data: {
        followerId: sarah.id,
        followingId: foodBank.id
      }
    })
  ]);

  // Find completed claims for ratings
  const completedClaims = claims.filter(c => c.status === 'COMPLETED');
  const completedDonations = donations.filter(d => d.status === 'COMPLETED');

  // Create comprehensive ratings for admin testing
  const ratings = await Promise.all([
    // Food Bank rates Sarah's donation - Excellent
    prisma.rating.create({
      data: {
        fromUserId: foodBank.id,
        toUserId: sarah.id,
        donationId: completedDonations[0]?.id,
        type: RatingType.DONATION_QUALITY,
        score: 5,
        review: 'Excellent quality vegetables. Very fresh and well-packaged. Sarah always provides the best produce!',
        criteria: {
          punctuality: 5,
          quality: 5,
          communication: 5
        }
      }
    }),

    // Sarah rates Food Bank's pickup service - Excellent
    prisma.rating.create({
      data: {
        fromUserId: sarah.id,
        toUserId: foodBank.id,
        claimId: completedClaims[0]?.id,
        type: RatingType.PICKUP_SERVICE,
        score: 5,
        review: 'Very professional and punctual pickup service. The team is always courteous.',
        criteria: {
          punctuality: 5,
          communication: 5,
          care: 5
        }
      }
    }),

    // Volunteer rates Food Bank - Excellent
    prisma.rating.create({
      data: {
        fromUserId: volunteer.id,
        toUserId: foodBank.id,
        type: RatingType.OVERALL_EXPERIENCE,
        score: 5,
        review: 'Great organization to work with. Very organized and appreciative of volunteers.',
        criteria: {
          organization: 5,
          communication: 5,
          appreciation: 5
        }
      }
    }),

    // Food Bank rates Volunteer - Excellent
    prisma.rating.create({
      data: {
        fromUserId: foodBank.id,
        toUserId: volunteer.id,
        type: RatingType.OVERALL_EXPERIENCE,
        score: 5,
        review: 'Excellent volunteer. Always reliable and helpful. Highly recommend!',
        criteria: {
          reliability: 5,
          helpfulness: 5,
          communication: 5
        }
      }
    }),

    // Additional ratings for variety - Good
    prisma.rating.create({
      data: {
        fromUserId: foodBank.id,
        toUserId: sarah.id,
        donationId: completedDonations[1]?.id,
        type: RatingType.DONATION_QUALITY,
        score: 4,
        review: 'Good quality canned goods. Very helpful for our pantry. Some items were close to expiry but still usable.',
        criteria: {
          punctuality: 4,
          quality: 4,
          communication: 5
        }
      }
    }),

    // Volunteer rates Sarah - Excellent
    prisma.rating.create({
      data: {
        fromUserId: sarah.id,
        toUserId: volunteer.id,
        type: RatingType.OVERALL_EXPERIENCE,
        score: 5,
        review: 'Amazing volunteer! Made the pickup process so smooth and efficient.',
        criteria: {
          helpfulness: 5,
          communication: 5,
          efficiency: 5
        }
      }
    }),

    // Negative rating for admin testing - Poor
    prisma.rating.create({
      data: {
        fromUserId: foodBank.id,
        toUserId: sarah.id,
        donationId: completedDonations[2]?.id,
        type: RatingType.DONATION_QUALITY,
        score: 2,
        review: 'Poor quality items. Most food was expired and unsafe to consume. Very disappointed.',
        criteria: {
          punctuality: 3,
          quality: 1,
          communication: 2
        }
      }
    }),

    // Neutral rating - Average
    prisma.rating.create({
      data: {
        fromUserId: sarah.id,
        toUserId: foodBank.id,
        claimId: completedClaims[1]?.id,
        type: RatingType.PICKUP_SERVICE,
        score: 3,
        review: 'Average experience. Pickup was delayed by 30 minutes but staff was apologetic.',
        criteria: {
          punctuality: 2,
          communication: 4,
          care: 3
        }
      }
    }),

    // Flagged rating for moderation testing - Inappropriate content
    prisma.rating.create({
      data: {
        fromUserId: volunteer.id,
        toUserId: foodBank.id,
        type: RatingType.OVERALL_EXPERIENCE,
        score: 1,
        review: 'This organization is terrible! They are incompetent and waste everyone\'s time. I hate working with them!',
        criteria: {
          organization: 1,
          communication: 1,
          appreciation: 1
        }
      }
    }),

    // Another flagged rating - Spam-like
    prisma.rating.create({
      data: {
        fromUserId: foodBank.id,
        toUserId: volunteer.id,
        type: RatingType.OVERALL_EXPERIENCE,
        score: 5,
        review: 'BUY NOW! AMAZING DEALS! CLICK HERE FOR FREE MONEY! This volunteer is the best ever!',
        criteria: {
          reliability: 5,
          helpfulness: 5,
          communication: 5
        }
      }
    }),

    // Recent rating for timeline testing
    prisma.rating.create({
      data: {
        fromUserId: sarah.id,
        toUserId: foodBank.id,
        type: RatingType.DONATION_QUALITY,
        score: 4,
        review: 'Recent donation went well. Good communication throughout the process.',
        criteria: {
          punctuality: 4,
          quality: 4,
          communication: 5
        }
      }
    })
  ]);

  console.log(`✅ Created ${socialConnections.length} social connections and ${ratings.length} ratings`);
  return { socialConnections, ratings };
} 