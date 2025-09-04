import { PrismaClient, DonationStatus, FoodCategory, DonationUrgency } from '@prisma/client';

export async function seedDonations(prisma: PrismaClient, users: any[]) {
  console.log('🍎 Seeding donations...');

  const sarah = users.find(u => u.email === 'sarah.johnson@example.com');
  const foodBank = users.find(u => u.email === 'info@communityfoodbank.org');

  if (!sarah || !foodBank) {
    throw new Error('Required users not found for donations seeding');
  }

  const sarahAddress = await prisma.address.findFirst({ where: { userId: sarah.id } });
  const foodBankAddress = await prisma.address.findFirst({ where: { userId: foodBank.id } });

  if (!sarahAddress || !foodBankAddress) {
    throw new Error('Required addresses not found for donations seeding');
  }

  const donations = await Promise.all([
    // Sarah's donations
    prisma.donation.create({
      data: {
        donorId: sarah.id,
        title: 'Fresh Garden Vegetables',
        description: 'Fresh tomatoes, cucumbers, and bell peppers from my garden. All organic and pesticide-free.',
        category: FoodCategory.FRUITS_VEGETABLES,
        subcategory: 'vegetables',
        quantity: 5.0,
        unit: 'kg',
        estimatedServings: 20,
        expiryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        freshness: 'fresh',
        allergens: [],
        dietaryInfo: ['organic', 'pesticide-free'],
        addressId: sarahAddress.id,
        availableFrom: new Date(),
        availableUntil: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        status: DonationStatus.COMPLETED,
        urgency: DonationUrgency.MEDIUM,
        isFree: true,
        targetRecipients: ['charities', 'individuals'],
        viewCount: 15,
        claimCount: 1,
        publishedAt: new Date()
      }
    }),

    prisma.donation.create({
      data: {
        donorId: sarah.id,
        title: 'Homemade Bread and Pastries',
        description: 'Freshly baked whole wheat bread and croissants. Made this morning.',
        category: FoodCategory.BAKERY_ITEMS,
        subcategory: 'bread',
        quantity: 12.0,
        unit: 'pieces',
        estimatedServings: 12,
        expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        freshness: 'fresh',
        allergens: ['gluten', 'wheat'],
        dietaryInfo: ['homemade'],
        addressId: sarahAddress.id,
        availableFrom: new Date(),
        availableUntil: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        status: DonationStatus.ACTIVE,
        urgency: DonationUrgency.HIGH,
        isFree: true,
        targetRecipients: ['charities', 'individuals'],
        viewCount: 8,
        claimCount: 0,
        publishedAt: new Date()
      }
    }),

    prisma.donation.create({
      data: {
        donorId: sarah.id,
        title: 'Canned Goods Collection',
        description: 'Various canned vegetables, beans, and soups. All within expiration date.',
        category: FoodCategory.PACKAGED_FOODS,
        subcategory: 'canned',
        quantity: 25.0,
        unit: 'cans',
        estimatedServings: 50,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        freshness: 'good',
        allergens: [],
        dietaryInfo: ['vegetarian'],
        addressId: sarahAddress.id,
        availableFrom: new Date(),
        availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        status: DonationStatus.COMPLETED,
        urgency: DonationUrgency.LOW,
        isFree: true,
        targetRecipients: ['charities'],
        viewCount: 12,
        claimCount: 1,
        publishedAt: new Date()
      }
    }),

    // Additional donations for variety
    prisma.donation.create({
      data: {
        donorId: sarah.id,
        title: 'Fresh Fruits Basket',
        description: 'Assorted fresh fruits including apples, oranges, and bananas.',
        category: FoodCategory.FRUITS_VEGETABLES,
        subcategory: 'fruits',
        quantity: 8.0,
        unit: 'kg',
        estimatedServings: 32,
        expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        freshness: 'fresh',
        allergens: [],
        dietaryInfo: ['vegan', 'organic'],
        addressId: sarahAddress.id,
        availableFrom: new Date(),
        availableUntil: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        status: DonationStatus.ACTIVE,
        urgency: DonationUrgency.MEDIUM,
        isFree: true,
        targetRecipients: ['charities', 'individuals'],
        viewCount: 6,
        claimCount: 0,
        publishedAt: new Date()
      }
    }),

    prisma.donation.create({
      data: {
        donorId: sarah.id,
        title: 'Dairy Products',
        description: 'Milk, cheese, and yogurt. All within expiration date.',
        category: FoodCategory.DAIRY_PRODUCTS,
        subcategory: 'dairy',
        quantity: 10.0,
        unit: 'items',
        estimatedServings: 20,
        expiryDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        freshness: 'fresh',
        allergens: ['dairy'],
        dietaryInfo: ['vegetarian'],
        addressId: sarahAddress.id,
        availableFrom: new Date(),
        availableUntil: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
        status: DonationStatus.ACTIVE,
        urgency: DonationUrgency.HIGH,
        isFree: true,
        targetRecipients: ['charities'],
        viewCount: 4,
        claimCount: 0,
        publishedAt: new Date()
      }
    })
  ]);

  console.log(`✅ Created ${donations.length} donations`);
  return donations;
} 