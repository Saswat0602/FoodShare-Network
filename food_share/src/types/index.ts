// User Types
export type UserRole = 'donor' | 'charity' | 'volunteer';

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  profilePhoto?: string;
  address: Address;
  organizationName?: string;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  bio?: string; // Added for About Me section
  preferences?: UserPreferences; // Added for Edit Profile modal
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  latitude: number;
  longitude: number;
}

// Authentication Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  profilePhoto?: string;
  address: Address;
  organizationName?: string;
  verificationDocuments?: string[];
  preferences: UserPreferences;
}

export interface UserPreferences {
  notifications: NotificationPreferences;
  serviceRadius: number;
  foodCategories: string[];
}

export interface NotificationPreferences {
  push: boolean;
  email: boolean;
  sms: boolean;
  newDonations: boolean;
  pickupUpdates: boolean;
  ratings: boolean;
}

// Donation Types
export interface Donation {
  id: string;
  donorId: string;
  donor: User;
  title: string;
  description: string;
  category: FoodCategory;
  quantity: number;
  unit: string;
  expiryDate: string;
  allergens: string[];
  photos: string[];
  pickupAddress: Address;
  availableTimeSlots: TimeSlot[];
  specialInstructions?: string;
  status: DonationStatus;
  createdAt: string;
  updatedAt: string;
  claimedBy?: string;
  claimedAt?: string;
}

export type FoodCategory = 
  | 'fruits'
  | 'vegetables'
  | 'dairy'
  | 'bread'
  | 'canned'
  | 'frozen'
  | 'pantry'
  | 'beverages'
  | 'snacks'
  | 'meals'
  | 'other';

export type DonationStatus = 
  | 'available'
  | 'claimed'
  | 'picked_up'
  | 'delivered'
  | 'expired'
  | 'cancelled';

export interface TimeSlot {
  id: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

// Pickup Types
export interface Pickup {
  id: string;
  donationId: string;
  donation: Donation;
  donorId: string;
  donor: User;
  charityId: string;
  charity: User;
  volunteerId?: string;
  volunteer?: User;
  scheduledTime: string;
  pickupAddress: Address;
  deliveryAddress: Address;
  status: PickupStatus;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  rating?: number;
  review?: string;
}

export type PickupStatus = 
  | 'scheduled'
  | 'in_progress'
  | 'picked_up'
  | 'in_transit'
  | 'delivered'
  | 'cancelled'
  | 'failed';

// Schedule Types
export interface ScheduleEvent {
  id: string;
  type: 'pickup' | 'donation' | 'delivery';
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  location: Address;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  relatedId: string; // pickupId or donationId
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
}

export type NotificationType = 
  | 'new_donation'
  | 'donation_claimed'
  | 'pickup_scheduled'
  | 'pickup_started'
  | 'pickup_completed'
  | 'rating_received'
  | 'verification_approved'
  | 'verification_rejected'
  | 'system_alert';

// Rating & Review Types
export interface Rating {
  id: string;
  fromUserId: string;
  fromUser: User;
  toUserId: string;
  toUser: User;
  donationId?: string;
  pickupId?: string;
  rating: number;
  review?: string;
  photos?: string[];
  createdAt: string;
}

// Filter Types
export interface DonationFilters {
  search?: string;
  categories?: FoodCategory[];
  distance?: number;
  expiryTime?: 'today' | 'tomorrow' | 'week';
  donorRating?: number;
  sortBy?: 'nearest' | 'latest' | 'expiring_soon';
}

// UI State Types
export interface UIState {
  theme: 'light' | 'dark' | 'system';
  isLoading: boolean;
  modals: {
    [key: string]: boolean;
  };
  errors: {
    [key: string]: string;
  };
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Navigation Types
export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  OTPVerification: { email: string };
};

export type OnboardingStackParamList = {
  Welcome: undefined;
  Features: undefined;
  RoleSelection: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Donations: undefined;
  Schedule: undefined;
  Profile: undefined;
};

export type HomeStackParamList = {
  Dashboard: undefined;
  RecentActivity: undefined;
  Notifications: undefined;
  Analytics: undefined;
};

export type DonationsStackParamList = {
  DonationsList: undefined;
  DonationDetails: { donationId: string };
  CreateDonation: undefined;
  FilterScreen: undefined;
};

export type ScheduleStackParamList = {
  ScheduleOverview: undefined;
  ScheduleDetails: { sectionKey: string; sectionTitle: string; sectionIcon: string };
  PickupDetails: { pickupId: string };
  PickupWorkflow: { pickupId: string; step: string };
};

export type ProfileStackParamList = {
  Profile: undefined;
  EditProfile: undefined;
  Settings: undefined;
  Verification: undefined;
};

export type ModalStackParamList = {
  Chat: { userId: string };
  Map: { locations: Address[] };
  Camera: { onCapture: (photo: string) => void };
  Rating: { userId: string; donationId?: string };
};

// Component Props Types
export interface BaseComponentProps {
  children?: React.ReactNode;
  style?: any;
  testID?: string;
}

export interface ButtonProps extends BaseComponentProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
}

export interface CardProps extends BaseComponentProps {
  title?: string;
  subtitle?: string;
  image?: string;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'outlined';
}

export interface InputProps extends BaseComponentProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
  numberOfLines?: number;
}

// Form Types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'phone' | 'select' | 'multiselect' | 'date' | 'time' | 'location' | 'image' | 'textarea';
  required?: boolean;
  validation?: any;
  options?: { label: string; value: any }[];
  placeholder?: string;
}

export interface FormData {
  [key: string]: any;
}

// Theme Types
export interface Theme {
  colors: {
    primary: string;
    primaryLight: string;
    primaryDark: string;
    secondary: string;
    secondaryLight: string;
    background: string;
    surface: string;
    card: string;
    input: string;
    textPrimary: string;
    textSecondary: string;
    textHint: string;
    onPrimary: string;
    success: string;
    warning: string;
    error: string;
    info: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  typography: {
    h1: any;
    h2: any;
    h3: any;
    h4: any;
    h5: any;
    body1: any;
    body2: any;
    caption: any;
    button: any;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: any;
}

// Location Types
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

// Camera Types
export interface CameraConfig {
  quality: number;
  maxWidth: number;
  maxHeight: number;
  includeBase64: boolean;
  saveToPhotos: boolean;
}

// Network Types
export interface NetworkInfo {
  isConnected: boolean;
  type: 'wifi' | 'cellular' | 'none';
  strength?: number;
}

// Analytics Types
export interface AnalyticsEvent {
  name: string;
  properties?: { [key: string]: any };
  timestamp: string;
}

export interface UserMetrics {
  totalDonations: number;
  totalPickups: number;
  totalImpact: number; // in kg of food saved
  averageRating: number;
  completionRate: number;
  activeStreak: number;
}

// All types are exported above 