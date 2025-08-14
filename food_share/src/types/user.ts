export interface ChangeRoleRequest {
  newRole: string;
  reason?: string;
  updateCapabilities?: boolean;
}

export interface RoleInfo {
  role: string;
  name: string;
  description: string;
  capabilities: string[];
  requirements: string[];
}

export interface AvailableRolesResponse {
  roles: RoleInfo[];
  currentRole: string;
  canChange: boolean;
  cooldownPeriod?: number;
}

export interface ChangeRoleResponse {
  success: boolean;
  message: string;
  newRole: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  phone?: string;
  role: string;
  userType: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  profile?: UserProfile;
  fullName?: string;
  bio?: string;
  profilePhoto?: string;
  preferences?: UserPreferences;
}

export interface UserProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  displayName?: string;
  bio?: string;
  avatar?: string;
  organizationName?: string;
  organizationLicense?: string;
  taxId?: string;
  website?: string;
  contactPerson?: string;
  contactPhone?: string;
  contactEmail?: string;
  serviceRadius?: number;
  specializations?: string[];
  canReceiveDonations?: boolean;
  canMakeDonations?: boolean;
  canVolunteer?: boolean;
  preferredDonationTypes?: string[];
  maxPickupDistance?: number;
  vehicleType?: string;
  availabilitySchedule?: any;
  isPublic?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAnalytics {
  totalDonations: number;
  totalClaims: number;
  totalVolunteerHours: number;
  totalImpact: {
    foodWastePrevented: number;
    peopleFed: number;
    carbonFootprintReduced: number;
  };
  monthlyStats: {
    donations: number;
    claims: number;
    volunteerHours: number;
  };
  achievements: Achievement[];
  badges: Badge[];
  streaks: Streak[];
}

export interface DonationFilters {
  status?: string;
  category?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export interface ClaimFilters {
  status?: string;
  page?: number;
  limit?: number;
  search?: string;
}

export interface AddressData {
  type: string;
  label?: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  landmark?: string;
  instructions?: string;
  isDefault?: boolean;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  bio?: string;
  organizationName?: string;
  website?: string;
  contactPhone?: string;
  contactEmail?: string;
  serviceRadius?: number;
  specializations?: string[];
  isPublic?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
}

// Additional types for profile functionality
export interface UserPreferences {
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
    donationAlerts: boolean;
    claimUpdates: boolean;
    volunteerOpportunities: boolean;
    communityUpdates: boolean;
  };
  privacy: {
    showProfile: boolean;
    showDonations: boolean;
    showClaims: boolean;
    showLocation: boolean;
  };
  matching: {
    autoMatch: boolean;
    maxDistance: number;
    preferredCategories: string[];
    preferredOrganizations: string[];
  };
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  donationAlerts: boolean;
  claimUpdates: boolean;
  volunteerOpportunities: boolean;
  communityUpdates: boolean;
  newDonations: boolean;
  pickupUpdates: boolean;
  ratings: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  points: number;
  unlockedAt?: string;
  progress?: number;
  maxProgress?: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  rarity: string;
  awardedAt?: string;
}

export interface Streak {
  id: string;
  type: string;
  currentCount: number;
  longestCount: number;
  lastActivity: string;
  nextMilestone: number;
}

export interface ImpactStat {
  id: string;
  type: string;
  value: number;
  unit: string;
  description: string;
  date: string;
}

export interface DietaryPreference {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export interface SocialConnection {
  id: string;
  userId: string;
  followerId: string;
  followedAt: string;
  user: {
    id: string;
    displayName: string;
    avatar?: string;
    role: string;
  };
}
