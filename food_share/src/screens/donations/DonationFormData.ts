// Static data for donation form

export interface Category {
  value: string;
  label: string;
  icon: string;
  iconType: 'community' | 'material';
}

export interface Unit {
  value: string;
  label: string;
  description: string;
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export interface UrgencyLevel {
  value: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  label: string;
  color: string;
}

// Indian food categories with icons (matching backend enum)
export const categories: Category[] = [
  { value: 'GRAINS_CEREALS', label: 'Grains & Cereals', icon: 'grain', iconType: 'community' },
  { value: 'FRUITS_VEGETABLES', label: 'Fruits & Vegetables', icon: 'food-apple', iconType: 'community' },
  { value: 'DAIRY_PRODUCTS', label: 'Dairy Products', icon: 'cup-water', iconType: 'community' },
  { value: 'MEAT_SEAFOOD', label: 'Meat & Seafood', icon: 'food-steak', iconType: 'community' },
  { value: 'BAKERY_ITEMS', label: 'Bakery Items', icon: 'cake-variant', iconType: 'community' },
  { value: 'PREPARED_MEALS', label: 'Prepared Meals', icon: 'food-variant', iconType: 'community' },
  { value: 'PACKAGED_FOODS', label: 'Packaged Foods', icon: 'package-variant', iconType: 'community' },
  { value: 'BEVERAGES', label: 'Beverages', icon: 'coffee', iconType: 'community' },
  { value: 'FROZEN_FOODS', label: 'Frozen Foods', icon: 'snowflake', iconType: 'community' },
  { value: 'CONDIMENTS_SPICES', label: 'Condiments & Spices', icon: 'spice', iconType: 'community' },
  { value: 'OTHER', label: 'Other', icon: 'dots-horizontal', iconType: 'community' },
];

// Units with descriptions (matching web version)
export const units: Unit[] = [
  { value: 'kg', label: 'Kilograms', description: 'Weight measurement' },
  { value: 'grams', label: 'Grams', description: 'Small weight measurement' },
  { value: 'liters', label: 'Liters', description: 'Volume measurement' },
  { value: 'pieces', label: 'Pieces', description: 'Individual items' },
  { value: 'packets', label: 'Packets', description: 'Small packages' },
  { value: 'boxes', label: 'Boxes', description: 'Box containers' },
  { value: 'bottles', label: 'Bottles', description: 'Bottle containers' },
  { value: 'cans', label: 'Cans', description: 'Can containers' },
  { value: 'dozens', label: 'Dozens', description: '12 items' },
];

// Currency options
export const currencies: Currency[] = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

// Urgency levels
export const urgencyLevels: UrgencyLevel[] = [
  { value: 'LOW', label: 'Low', color: '#4CAF50' },
  { value: 'MEDIUM', label: 'Medium', color: '#FF9800' },
  { value: 'HIGH', label: 'High', color: '#F44336' },
  { value: 'CRITICAL', label: 'Critical', color: '#9C27B0' },
];

// Default form values
export const defaultFormData = {
  title: '',
  description: '',
  quantity: '',
  unit: 'kg' as const,
  category: '',
  expiryDate: undefined as Date | undefined,
  allergens: [] as string[],
  dietaryInfo: [] as string[],
  pickupInstructions: '',
  isFree: true,
  price: '',
  currency: 'INR' as const,
  addressId: '',
  availableFrom: new Date(),
  availableUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  urgency: 'MEDIUM' as const,
};

// Validation messages
export const validationMessages = {
  requiredFields: 'Please fill in all required fields (Title, Description, Quantity, Unit, Category)',
  invalidQuantity: 'Please enter a valid quantity',
  invalidPrice: 'Please enter a valid price for paid donations',
  noAddressFound: 'Please add an address in your profile before creating a donation.',
  donationCreated: 'Donation created successfully!',
  donationUpdated: 'Donation updated successfully!',
  donationCreateError: 'Failed to create donation',
  donationUpdateError: 'Failed to update donation',
  loadDonationError: 'Failed to load donation data for editing',
} as const;
