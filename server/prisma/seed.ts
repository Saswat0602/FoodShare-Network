import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create admin user
  const hashedPassword = await bcrypt.hash('admin123', 12);
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@foodshare.app' },
    update: {},
    create: {
      email: 'admin@foodshare.app',
      password: hashedPassword,
      role: 'ADMIN',
      userType: 'INDIVIDUAL',
      isActive: true,
      isVerified: true,
      verificationStatus: 'VERIFIED',
      profile: {
        create: {
          firstName: 'Admin',
          lastName: 'User',
          displayName: 'FoodShare Admin',
          bio: 'System administrator for FoodShare Network',
        },
      },
      addresses: {
        create: {
          type: 'primary',
          label: 'Main Office',
          street: '123 Admin Street',
          city: 'San Francisco',
          state: 'CA',
          country: 'USA',
          postalCode: '94105',
          latitude: 37.7749,
          longitude: -122.4194,
          isDefault: true,
        },
      },
    },
  });

  // Create sample donor
  const donorPassword = await bcrypt.hash('donor123', 12);
  
  const donorUser = await prisma.user.upsert({
    where: { email: 'donor@foodshare.app' },
    update: {},
    create: {
      email: 'donor@foodshare.app',
      password: donorPassword,
      role: 'DONOR',
      userType: 'RESTAURANT',
      isActive: true,
      isVerified: true,
      verificationStatus: 'VERIFIED',
      profile: {
        create: {
          firstName: 'John',
          lastName: 'Donor',
          displayName: 'Fresh Foods Restaurant',
          bio: 'Local restaurant committed to reducing food waste',
          organizationName: 'Fresh Foods Restaurant',
          organizationLicense: 'LIC123456',
          contactPerson: 'John Donor',
          contactPhone: '+1234567890',
          contactEmail: 'contact@freshfoods.com',
          serviceRadius: 15.0,
          specializations: ['prepared_meals', 'fresh_produce'],
        },
      },
      addresses: {
        create: {
          type: 'primary',
          label: 'Restaurant',
          street: '456 Food Street',
          city: 'San Francisco',
          state: 'CA',
          country: 'USA',
          postalCode: '94102',
          latitude: 37.7849,
          longitude: -122.4094,
          isDefault: true,
        },
      },
    },
  });

  // Create sample charity
  const charityPassword = await bcrypt.hash('charity123', 12);
  
  const charityUser = await prisma.user.upsert({
    where: { email: 'charity@foodshare.app' },
    update: {},
    create: {
      email: 'charity@foodshare.app',
      password: charityPassword,
      role: 'CHARITY',
      userType: 'CHARITY_ORGANIZATION',
      isActive: true,
      isVerified: true,
      verificationStatus: 'VERIFIED',
      profile: {
        create: {
          firstName: 'Sarah',
          lastName: 'Charity',
          displayName: 'Community Food Bank',
          bio: 'Providing food assistance to those in need',
          organizationName: 'Community Food Bank',
          organizationLicense: 'CHARITY789',
          contactPerson: 'Sarah Charity',
          contactPhone: '+1234567891',
          contactEmail: 'info@communityfoodbank.org',
          serviceRadius: 25.0,
          specializations: ['emergency_food', 'community_support'],
        },
      },
      addresses: {
        create: {
          type: 'primary',
          label: 'Food Bank',
          street: '789 Help Street',
          city: 'San Francisco',
          state: 'CA',
          country: 'USA',
          postalCode: '94103',
          latitude: 37.7649,
          longitude: -122.3994,
          isDefault: true,
        },
      },
    },
  });

  // Create sample volunteer
  const volunteerPassword = await bcrypt.hash('volunteer123', 12);
  
  const volunteerUser = await prisma.user.upsert({
    where: { email: 'volunteer@foodshare.app' },
    update: {},
    create: {
      email: 'volunteer@foodshare.app',
      password: volunteerPassword,
      role: 'VOLUNTEER',
      userType: 'INDIVIDUAL',
      isActive: true,
      isVerified: true,
      verificationStatus: 'VERIFIED',
      profile: {
        create: {
          firstName: 'Mike',
          lastName: 'Volunteer',
          displayName: 'Mike V',
          bio: 'Passionate about helping the community and reducing food waste',
          serviceRadius: 20.0,
          specializations: ['pickup_delivery', 'community_outreach'],
        },
      },
      addresses: {
        create: {
          type: 'primary',
          label: 'Home',
          street: '321 Volunteer Ave',
          city: 'San Francisco',
          state: 'CA',
          country: 'USA',
          postalCode: '94104',
          latitude: 37.7549,
          longitude: -122.3894,
          isDefault: true,
        },
      },
    },
  });

  console.log('✅ Database seeding completed!');
  console.log('Created users:');
  console.log(`- Admin: ${adminUser.email}`);
  console.log(`- Donor: ${donorUser.email}`);
  console.log(`- Charity: ${charityUser.email}`);
  console.log(`- Volunteer: ${volunteerUser.email}`);
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 