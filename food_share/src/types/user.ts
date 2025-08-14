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
}

export interface AvailableRolesResponse {
  currentRole: string;
  availableRoles: RoleInfo[];
}

export interface ChangeRoleResponse {
  message: string;
  user: User;
  oldRole: string;
  newRole: string;
}

export interface User {
  id: string;
  email: string;
  phone?: string;
  role: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  profile?: UserProfile;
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
  canMakeDonations: boolean;
  canReceiveDonations: boolean;
  canVolunteer: boolean;
  totalDonations: number;
  totalClaims: number;
  totalVolunteerHours: number;
  impactScore: number;
  averageRating: number;
  totalRatings: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserAnalytics {
  totalDonations: number;
  totalClaims: number;
  totalVolunteerHours: number;
  averageRating: number;
  totalRatings: number;
  impactScore: number;
  totalAchievements: number;
  totalBadges: number;
  totalPoints: number;
  followersCount: number;
  followingCount: number;
  currentDonationStreak: number;
  longestDonationStreak: number;
  currentClaimStreak: number;
  longestClaimStreak: number;
  totalCarbonSaved: number;
  totalMoneySaved: number;
  totalPeopleHelped: number;
  recentDonations: number;
  recentClaims: number;
  recentRatings: number;
  profileCompleteness: number;
  monthlyStats: Record<string, any>;
}

export interface DonationFilters {
  status?: string;
  category?: string;
  page?: number;
  limit?: number;
}

export interface ClaimFilters {
  status?: string;
  page?: number;
  limit?: number;
}

export interface AddressData {
  type: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
  label?: string;
}

export interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  bio?: string;
  story?: string;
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
  availabilitySchedule?: Record<string, any>;
  isPublic?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  profileTheme?: string;
  profileLayout?: string;
  socialLinks?: Record<string, string>;
}
