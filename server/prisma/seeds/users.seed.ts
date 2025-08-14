import { PrismaClient, UserRole, UserType, VerificationStatus } from '@prisma/client';
const bcrypt = require('bcryptjs');

export async function seedUsers(prisma: PrismaClient) {
  console.log('👤 Seeding users...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  // Create test users
  const users = await Promise.all([
    // User 1: Sarah Johnson - Active Donor
    prisma.user.create({
      data: {
        email: 'sarah.johnson@example.com',
        phone: '+1234567890',
        password: hashedPassword,
        role: UserRole.DONOR,
        userType: UserType.INDIVIDUAL,
        isVerified: true,
        verificationStatus: VerificationStatus.VERIFIED,
        profile: {
          create: {
            firstName: 'Sarah',
            lastName: 'Johnson',
            displayName: 'Sarah J.',
            bio: 'Passionate about reducing food waste and helping my community. I love cooking and sharing fresh produce from my garden.',
            story: 'I started donating food after seeing how much was going to waste in my neighborhood. Now I\'m proud to have helped over 50 families with fresh, healthy food.',
            avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
            organizationName: null,
            serviceRadius: 15.0,
            specializations: ['fruits', 'vegetables', 'bakery'],
            canReceiveDonations: false,
            canMakeDonations: true,
            canVolunteer: true,
            totalDonations: 45,
            totalClaims: 0,
            totalVolunteerHours: 12.5,
            impactScore: 8.7,
            averageRating: 4.8,
            totalRatings: 23,
            isPublic: true,
            showEmail: false,
            showPhone: false,
            showAddress: true,
            socialLinks: {
              instagram: 'sarah_foodsharer',
              facebook: 'sarah.johnson.food'
            }
          }
        },
        addresses: {
          create: [
            {
              type: 'primary',
              label: 'Home',
              street: '123 Oak Street',
              city: 'Springfield',
              state: 'IL',
              country: 'USA',
              postalCode: '62701',
              latitude: 39.7817,
              longitude: -89.6501,
              isDefault: true
            }
          ]
        },
        preferences: {
          create: {
            pushNotifications: true,
            emailNotifications: true,
            smsNotifications: false,
            newDonations: true,
            donationUpdates: true,
            claimUpdates: false,
            pickupReminders: true,
            ratingNotifications: true,
            achievementNotifications: true,
            socialNotifications: true,
            profileVisibility: 'public',
            showLocation: true,
            showContactInfo: false,
            allowMessages: true,
            language: 'en',
            theme: 'light',
            fontSize: 'medium',
            autoRefresh: true
          }
        },
        dietaryPreferences: {
          create: {
            isVegetarian: false,
            isVegan: false,
            isGlutenFree: false,
            isDairyFree: false,
            isNutFree: false,
            allergens: [],
            healthGoals: ['maintenance'],
            preferOrganic: true,
            preferLocal: true,
            preferFresh: true,
            notes: 'I prefer fresh, local produce when possible.'
          }
        }
      }
    }),

    // User 2: Community Food Bank - Active Recipient
    prisma.user.create({
      data: {
        email: 'info@communityfoodbank.org',
        phone: '+1234567891',
        password: hashedPassword,
        role: UserRole.RECIPIENT,
        userType: UserType.FOOD_BANK,
        isVerified: true,
        verificationStatus: VerificationStatus.VERIFIED,
        profile: {
          create: {
            firstName: 'Community',
            lastName: 'Food Bank',
            displayName: 'Community Food Bank',
            bio: 'Serving our community by providing food assistance to those in need.',
            story: 'We have been serving the Springfield community for over 20 years, helping thousands of families access nutritious food.',
            avatar: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=150&h=150&fit=crop&crop=center',
            organizationName: 'Community Food Bank',
            organizationLicense: 'FB-2024-001',
            taxId: '12-3456789',
            website: 'https://communityfoodbank.org',
            contactPerson: 'Maria Rodriguez',
            contactPhone: '+1234567891',
            contactEmail: 'info@communityfoodbank.org',
            serviceRadius: 50.0,
            specializations: ['emergency_food', 'family_meals', 'nutrition_education'],
            canReceiveDonations: true,
            canMakeDonations: false,
            canVolunteer: true,
            totalDonations: 0,
            totalClaims: 156,
            totalVolunteerHours: 89.5,
            impactScore: 9.8,
            averageRating: 4.9,
            totalRatings: 67,
            isPublic: true,
            showEmail: true,
            showPhone: true,
            showAddress: true,
            socialLinks: {
              facebook: 'communityfoodbank',
              twitter: 'commfoodbank',
              instagram: 'community_food_bank'
            }
          }
        },
        addresses: {
          create: [
            {
              type: 'primary',
              label: 'Main Office',
              street: '456 Hope Avenue',
              city: 'Springfield',
              state: 'IL',
              country: 'USA',
              postalCode: '62702',
              latitude: 39.7917,
              longitude: -89.6401,
              isDefault: true
            }
          ]
        },
        preferences: {
          create: {
            pushNotifications: true,
            emailNotifications: true,
            smsNotifications: true,
            newDonations: true,
            donationUpdates: true,
            claimUpdates: true,
            pickupReminders: true,
            ratingNotifications: true,
            achievementNotifications: true,
            socialNotifications: true,
            profileVisibility: 'public',
            showLocation: true,
            showContactInfo: true,
            allowMessages: true,
            language: 'en',
            theme: 'light',
            fontSize: 'medium',
            autoRefresh: true
          }
        },
        dietaryPreferences: {
          create: {
            isVegetarian: false,
            isVegan: false,
            isGlutenFree: false,
            isDairyFree: false,
            isNutFree: false,
            allergens: [],
            healthGoals: [],
            preferOrganic: false,
            preferLocal: true,
            preferFresh: true,
            notes: 'We accept all types of food donations to serve our diverse community needs.'
          }
        }
      }
    }),

    // User 3: Admin User
    prisma.user.create({
      data: {
        email: 'admin@foodshare.app',
        phone: '+1234567893',
        password: hashedPassword,
        role: UserRole.ADMIN,
        userType: UserType.INDIVIDUAL,
        isVerified: true,
        verificationStatus: VerificationStatus.VERIFIED,
        profile: {
          create: {
            firstName: 'Admin',
            lastName: 'User',
            displayName: 'System Administrator',
            bio: 'System administrator for FoodShare Network',
            story: 'Managing the platform to ensure smooth operations and community safety.',
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
            organizationName: null,
            serviceRadius: 50.0,
            specializations: ['platform_management'],
            canReceiveDonations: false,
            canMakeDonations: false,
            canVolunteer: false,
            totalDonations: 0,
            totalClaims: 0,
            totalVolunteerHours: 0,
            impactScore: 10.0,
            averageRating: 5.0,
            totalRatings: 0,
            isPublic: false,
            showEmail: true,
            showPhone: false,
            showAddress: false
          }
        },
        addresses: {
          create: [
            {
              type: 'primary',
              label: 'Office',
              street: '789 Admin Street',
              city: 'Springfield',
              state: 'IL',
              country: 'USA',
              postalCode: '62703',
              latitude: 39.8017,
              longitude: -89.6301,
              isDefault: true
            }
          ]
        },
        preferences: {
          create: {
            pushNotifications: true,
            emailNotifications: true,
            smsNotifications: true,
            newDonations: true,
            donationUpdates: true,
            claimUpdates: true,
            pickupReminders: true,
            ratingNotifications: true,
            achievementNotifications: true,
            socialNotifications: true,
            profileVisibility: 'private',
            showLocation: false,
            showContactInfo: false,
            allowMessages: true,
            language: 'en',
            theme: 'dark',
            fontSize: 'medium',
            autoRefresh: true
          }
        }
      }
    }),

    // User 4: Volunteer
    prisma.user.create({
      data: {
        email: 'volunteer@foodshare.app',
        phone: '+1234567894',
        password: hashedPassword,
        role: UserRole.VOLUNTEER,
        userType: UserType.INDIVIDUAL,
        isVerified: true,
        verificationStatus: VerificationStatus.VERIFIED,
        profile: {
          create: {
            firstName: 'Emma',
            lastName: 'Wilson',
            displayName: 'Emma W.',
            bio: 'Dedicated volunteer helping to bridge the gap between food donors and recipients.',
            story: 'I believe everyone deserves access to fresh, healthy food. I volunteer my time to help coordinate pickups and ensure food reaches those who need it most.',
            avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
            organizationName: null,
            serviceRadius: 25.0,
            specializations: ['pickup_coordination', 'community_outreach'],
            canReceiveDonations: false,
            canMakeDonations: false,
            canVolunteer: true,
            totalDonations: 0,
            totalClaims: 0,
            totalVolunteerHours: 45.5,
            impactScore: 9.2,
            averageRating: 4.9,
            totalRatings: 18,
            isPublic: true,
            showEmail: false,
            showPhone: false,
            showAddress: true,
            socialLinks: {
              instagram: 'emma_volunteer',
              twitter: 'emma_wilson_help'
            }
          }
        },
        addresses: {
          create: [
            {
              type: 'primary',
              label: 'Home',
              street: '456 Volunteer Lane',
              city: 'Springfield',
              state: 'IL',
              country: 'USA',
              postalCode: '62702',
              latitude: 39.7917,
              longitude: -89.6401,
              isDefault: true
            }
          ]
        },
        preferences: {
          create: {
            pushNotifications: true,
            emailNotifications: true,
            smsNotifications: true,
            newDonations: true,
            donationUpdates: true,
            claimUpdates: true,
            pickupReminders: true,
            ratingNotifications: true,
            achievementNotifications: true,
            socialNotifications: true,
            profileVisibility: 'public',
            showLocation: true,
            showContactInfo: false,
            allowMessages: true,
            language: 'en',
            theme: 'light',
            fontSize: 'medium',
            autoRefresh: true
          }
        }
      }
    }),

    // User 5: Both Donor & Recipient
    prisma.user.create({
      data: {
        email: 'both.user@example.com',
        phone: '+1234567895',
        password: hashedPassword,
        role: UserRole.BOTH,
        userType: UserType.INDIVIDUAL,
        isVerified: true,
        verificationStatus: VerificationStatus.VERIFIED,
        profile: {
          create: {
            firstName: 'Michael',
            lastName: 'Chen',
            displayName: 'Mike C.',
            bio: 'Community member who both shares surplus food and receives when needed. Building a sustainable food ecosystem.',
            story: 'I believe in the power of community sharing. Sometimes I have extra food from my garden or bulk purchases, and sometimes my family needs support. This platform helps us all.',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
            organizationName: null,
            serviceRadius: 20.0,
            specializations: ['fruits', 'vegetables', 'grains', 'community_support'],
            canReceiveDonations: true,
            canMakeDonations: true,
            canVolunteer: true,
            totalDonations: 12,
            totalClaims: 8,
            totalVolunteerHours: 6.0,
            impactScore: 7.5,
            averageRating: 4.7,
            totalRatings: 15,
            isPublic: true,
            showEmail: false,
            showPhone: false,
            showAddress: true,
            socialLinks: {
              instagram: 'mike_community',
              facebook: 'michael.chen.food'
            }
          }
        },
        addresses: {
          create: [
            {
              type: 'primary',
              label: 'Home',
              street: '789 Community Drive',
              city: 'Springfield',
              state: 'IL',
              country: 'USA',
              postalCode: '62704',
              latitude: 39.7717,
              longitude: -89.6601,
              isDefault: true
            }
          ]
        },
        preferences: {
          create: {
            pushNotifications: true,
            emailNotifications: true,
            smsNotifications: false,
            newDonations: true,
            donationUpdates: true,
            claimUpdates: true,
            pickupReminders: true,
            ratingNotifications: true,
            achievementNotifications: true,
            socialNotifications: true,
            profileVisibility: 'public',
            showLocation: true,
            showContactInfo: false,
            allowMessages: true,
            language: 'en',
            theme: 'light',
            fontSize: 'medium',
            autoRefresh: true
          }
        },
        dietaryPreferences: {
          create: {
            isVegetarian: false,
            isVegan: false,
            isGlutenFree: false,
            isDairyFree: false,
            isNutFree: false,
            allergens: [],
            healthGoals: ['maintenance'],
            preferOrganic: true,
            preferLocal: true,
            preferFresh: true,
            notes: 'Flexible with food preferences, focused on community sharing.'
          }
        }
      }
    })
  ]);

  console.log(`✅ Created ${users.length} users`);
  return users;
} 