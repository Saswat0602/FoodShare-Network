import { PrismaClient, ClaimStatus } from '@prisma/client';

export async function seedClaims(prisma: PrismaClient, users: any[], donations: any[]) {
  console.log('📋 Seeding claims...');

  const foodBank = users.find(u => u.email === 'info@communityfoodbank.org');
  const volunteer = users.find(u => u.email === 'volunteer@foodshare.app');

  if (!foodBank || !volunteer) {
    throw new Error('Required users not found for claims seeding');
  }

  // Find completed donations
  const completedDonations = donations.filter(d => d.status === 'COMPLETED');
  const activeDonations = donations.filter(d => d.status === 'ACTIVE');

  if (completedDonations.length === 0) {
    throw new Error('No completed donations found for claims seeding');
  }

  const claims = await Promise.all([
    // Claims for completed donations
    prisma.claim.create({
      data: {
        donationId: completedDonations[0].id,
        claimantId: foodBank.id,
        status: ClaimStatus.COMPLETED,
        requestedQuantity: 5.0,
        confirmedQuantity: 5.0,
        scheduledPickupTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        actualPickupTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        requirements: 'Need to pick up within 24 hours',
        notes: 'Perfect for our weekly distribution',
        confirmedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
      }
    }),

    prisma.claim.create({
      data: {
        donationId: completedDonations[1].id,
        claimantId: foodBank.id,
        status: ClaimStatus.COMPLETED,
        requestedQuantity: 25.0,
        confirmedQuantity: 25.0,
        scheduledPickupTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        actualPickupTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        requirements: 'Can pick up anytime this week',
        notes: 'Great addition to our pantry',
        confirmedAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000),
        completedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
      }
    }),

    // Claims for active donations
    prisma.claim.create({
      data: {
        donationId: activeDonations[0].id,
        claimantId: foodBank.id,
        status: ClaimStatus.CONFIRMED,
        requestedQuantity: 12.0,
        confirmedQuantity: 12.0,
        scheduledPickupTime: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        requirements: 'Need to pick up today',
        notes: 'Perfect for our breakfast program',
        confirmedAt: new Date()
      }
    }),

    prisma.claim.create({
      data: {
        donationId: activeDonations[1].id,
        claimantId: foodBank.id,
        status: ClaimStatus.PENDING,
        requestedQuantity: 8.0,
        requirements: 'Can pick up tomorrow',
        notes: 'Great for our fruit basket program'
      }
    }),

    prisma.claim.create({
      data: {
        donationId: activeDonations[2].id,
        claimantId: foodBank.id,
        status: ClaimStatus.SCHEDULED,
        requestedQuantity: 10.0,
        confirmedQuantity: 10.0,
        scheduledPickupTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        requirements: 'Need refrigeration for dairy products',
        notes: 'Will use for our senior meal program',
        confirmedAt: new Date()
      }
    })
  ]);

  console.log(`✅ Created ${claims.length} claims`);
  return claims;
} 