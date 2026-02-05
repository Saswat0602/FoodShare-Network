/**
 * Server-side validation utilities to replace multiple if-else statements
 * Following best practices with object-based validation instead of conditionals
 */

// ===== VALIDATION RULES =====
export interface ValidationRule {
  validate: (value: any) => boolean;
  message: string;
  required?: boolean;
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// ===== COMMON VALIDATION RULES =====
export const COMMON_VALIDATION_RULES = {
  required: (fieldName: string): ValidationRule => ({
    validate: (value: any) =>
      value !== null && value !== undefined && value !== '',
    message: `${fieldName} is required`,
    required: true,
  }),

  minLength: (min: number, fieldName: string): ValidationRule => ({
    validate: (value: string) => !value || value.length >= min,
    message: `${fieldName} must be at least ${min} characters long`,
  }),

  maxLength: (max: number, fieldName: string): ValidationRule => ({
    validate: (value: string) => !value || value.length <= max,
    message: `${fieldName} cannot exceed ${max} characters`,
  }),

  minValue: (min: number, fieldName: string): ValidationRule => ({
    validate: (value: number) => value >= min,
    message: `${fieldName} must be at least ${min}`,
  }),

  maxValue: (max: number, fieldName: string): ValidationRule => ({
    validate: (value: number) => value <= max,
    message: `${fieldName} cannot exceed ${max}`,
  }),

  positiveNumber: (fieldName: string): ValidationRule => ({
    validate: (value: number) => value > 0,
    message: `${fieldName} must be a positive number`,
  }),

  email: (): ValidationRule => ({
    validate: (value: string) => {
      if (!value) return true; // Optional field
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(value);
    },
    message: 'Invalid email format',
  }),

  phone: (): ValidationRule => ({
    validate: (value: string) => {
      if (!value) return true; // Optional field
      const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
      return phoneRegex.test(value) && value.replace(/\D/g, '').length >= 10;
    },
    message: 'Invalid phone number format',
  }),

  futureDate: (fieldName: string): ValidationRule => ({
    validate: (value: string | Date) => {
      if (!value) return true; // Optional field
      const date = new Date(value);
      return date > new Date();
    },
    message: `${fieldName} must be in the future`,
  }),

  pastDate: (fieldName: string): ValidationRule => ({
    validate: (value: string | Date) => {
      if (!value) return true; // Optional field
      const date = new Date(value);
      return date < new Date();
    },
    message: `${fieldName} must be in the past`,
  }),

  dateRange: (
    minDays: number,
    maxDays: number,
    fieldName: string,
  ): ValidationRule => ({
    validate: (value: string | Date) => {
      if (!value) return true; // Optional field
      const date = new Date(value);
      const now = new Date();
      const diffDays = (date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      return diffDays >= minDays && diffDays <= maxDays;
    },
    message: `${fieldName} must be between ${minDays} and ${maxDays} days from now`,
  }),

  enum: (allowedValues: string[], fieldName: string): ValidationRule => ({
    validate: (value: string) => !value || allowedValues.includes(value),
    message: `${fieldName} must be one of: ${allowedValues.join(', ')}`,
  }),

  arrayMinLength: (min: number, fieldName: string): ValidationRule => ({
    validate: (value: any[]) => !value || value.length >= min,
    message: `${fieldName} must have at least ${min} items`,
  }),

  arrayMaxLength: (max: number, fieldName: string): ValidationRule => ({
    validate: (value: any[]) => !value || value.length <= max,
    message: `${fieldName} cannot have more than ${max} items`,
  }),

  url: (): ValidationRule => ({
    validate: (value: string) => {
      if (!value) return true; // Optional field
      try {
        new URL(value);
        return true;
      } catch {
        return false;
      }
    },
    message: 'Invalid URL format',
  }),

  latitude: (): ValidationRule => ({
    validate: (value: number) => value >= -90 && value <= 90,
    message: 'Latitude must be between -90 and 90',
  }),

  longitude: (): ValidationRule => ({
    validate: (value: number) => value >= -180 && value <= 180,
    message: 'Longitude must be between -180 and 180',
  }),

  coordinates: (): ValidationRule => ({
    validate: (value: { latitude: number; longitude: number }) => {
      if (!value) return true;
      return (
        value.latitude >= -90 &&
        value.latitude <= 90 &&
        value.longitude >= -180 &&
        value.longitude <= 180
      );
    },
    message: 'Invalid coordinates',
  }),
} as const;

// ===== VALIDATION MANAGER =====
export class ValidationManager {
  /**
   * Validate data against multiple rules
   */
  static validate(
    data: Record<string, any>,
    rules: Record<string, ValidationRule[]>,
  ): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const [fieldName, fieldRules] of Object.entries(rules)) {
      const value = data[fieldName];

      for (const rule of fieldRules) {
        if (!rule.validate(value)) {
          if (rule.required) {
            errors.push(rule.message);
          } else {
            warnings.push(rule.message);
          }
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  /**
   * Validate single field
   */
  static validateField(value: any, rules: ValidationRule[]): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const rule of rules) {
      if (!rule.validate(value)) {
        if (rule.required) {
          errors.push(rule.message);
        } else {
          warnings.push(rule.message);
        }
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}

// ===== SPECIFIC VALIDATION SCHEMAS =====
export const DONATION_VALIDATION_RULES = {
  title: [
    COMMON_VALIDATION_RULES.required('Title'),
    COMMON_VALIDATION_RULES.minLength(3, 'Title'),
    COMMON_VALIDATION_RULES.maxLength(100, 'Title'),
  ],
  description: [
    COMMON_VALIDATION_RULES.required('Description'),
    COMMON_VALIDATION_RULES.minLength(10, 'Description'),
    COMMON_VALIDATION_RULES.maxLength(1000, 'Description'),
  ],
  quantity: [
    COMMON_VALIDATION_RULES.required('Quantity'),
    COMMON_VALIDATION_RULES.positiveNumber('Quantity'),
    COMMON_VALIDATION_RULES.maxValue(1000, 'Quantity'),
  ],
  category: [
    COMMON_VALIDATION_RULES.required('Category'),
    COMMON_VALIDATION_RULES.enum(
      [
        'FRUITS_VEGETABLES',
        'DAIRY',
        'MEAT_POULTRY',
        'BAKERY',
        'PREPARED_FOODS',
        'BEVERAGES',
        'SNACKS',
        'OTHER',
      ],
      'Category',
    ),
  ],
  urgency: [
    COMMON_VALIDATION_RULES.required('Urgency'),
    COMMON_VALIDATION_RULES.enum(
      ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      'Urgency',
    ),
  ],
  availableFrom: [
    COMMON_VALIDATION_RULES.required('Available From'),
    COMMON_VALIDATION_RULES.futureDate('Available From'),
  ],
  availableUntil: [
    COMMON_VALIDATION_RULES.required('Available Until'),
    COMMON_VALIDATION_RULES.futureDate('Available Until'),
  ],
  price: [
    COMMON_VALIDATION_RULES.minValue(0, 'Price'),
    COMMON_VALIDATION_RULES.maxValue(1000, 'Price'),
  ],
} as const;

export const CLAIM_VALIDATION_RULES = {
  donationId: [COMMON_VALIDATION_RULES.required('Donation ID')],
  requestedQuantity: [
    COMMON_VALIDATION_RULES.required('Requested Quantity'),
    COMMON_VALIDATION_RULES.positiveNumber('Requested Quantity'),
    COMMON_VALIDATION_RULES.maxValue(1000, 'Requested Quantity'),
  ],
  notes: [COMMON_VALIDATION_RULES.maxLength(500, 'Notes')],
  preferredPickupTime: [
    COMMON_VALIDATION_RULES.futureDate('Preferred Pickup Time'),
    COMMON_VALIDATION_RULES.dateRange(1, 30, 'Preferred Pickup Time'),
  ],
} as const;

export const USER_VALIDATION_RULES = {
  email: [
    COMMON_VALIDATION_RULES.required('Email'),
    COMMON_VALIDATION_RULES.email(),
  ],
  phone: [COMMON_VALIDATION_RULES.phone()],
  firstName: [
    COMMON_VALIDATION_RULES.required('First Name'),
    COMMON_VALIDATION_RULES.minLength(2, 'First Name'),
    COMMON_VALIDATION_RULES.maxLength(50, 'First Name'),
  ],
  lastName: [
    COMMON_VALIDATION_RULES.required('Last Name'),
    COMMON_VALIDATION_RULES.minLength(2, 'Last Name'),
    COMMON_VALIDATION_RULES.maxLength(50, 'Last Name'),
  ],
  bio: [COMMON_VALIDATION_RULES.maxLength(500, 'Bio')],
  organizationName: [
    COMMON_VALIDATION_RULES.maxLength(100, 'Organization Name'),
  ],
} as const;

export const ADDRESS_VALIDATION_RULES = {
  street: [
    COMMON_VALIDATION_RULES.required('Street'),
    COMMON_VALIDATION_RULES.minLength(5, 'Street'),
    COMMON_VALIDATION_RULES.maxLength(100, 'Street'),
  ],
  city: [
    COMMON_VALIDATION_RULES.required('City'),
    COMMON_VALIDATION_RULES.minLength(2, 'City'),
    COMMON_VALIDATION_RULES.maxLength(50, 'City'),
  ],
  state: [
    COMMON_VALIDATION_RULES.required('State'),
    COMMON_VALIDATION_RULES.minLength(2, 'State'),
    COMMON_VALIDATION_RULES.maxLength(50, 'State'),
  ],
  zipCode: [
    COMMON_VALIDATION_RULES.required('ZIP Code'),
    COMMON_VALIDATION_RULES.minLength(5, 'ZIP Code'),
    COMMON_VALIDATION_RULES.maxLength(10, 'ZIP Code'),
  ],
  latitude: [
    COMMON_VALIDATION_RULES.required('Latitude'),
    COMMON_VALIDATION_RULES.latitude(),
  ],
  longitude: [
    COMMON_VALIDATION_RULES.required('Longitude'),
    COMMON_VALIDATION_RULES.longitude(),
  ],
} as const;

// ===== VALIDATION HELPERS =====
export const validateDonation = (data: any): ValidationResult => {
  return ValidationManager.validate(
    data,
    DONATION_VALIDATION_RULES as unknown as Record<string, ValidationRule[]>,
  );
};

export const validateClaim = (data: any): ValidationResult => {
  return ValidationManager.validate(
    data,
    CLAIM_VALIDATION_RULES as unknown as Record<string, ValidationRule[]>,
  );
};

export const validateUser = (data: any): ValidationResult => {
  return ValidationManager.validate(
    data,
    USER_VALIDATION_RULES as unknown as Record<string, ValidationRule[]>,
  );
};

export const validateAddress = (data: any): ValidationResult => {
  return ValidationManager.validate(
    data,
    ADDRESS_VALIDATION_RULES as unknown as Record<string, ValidationRule[]>,
  );
};

// ===== CONDITIONAL VALIDATION =====
export const createConditionalValidator = <T>(
  conditions: Record<string, (data: T) => ValidationRule[]>,
) => {
  return (data: T): ValidationResult => {
    const errors: string[] = [];
    const warnings: string[] = [];

    for (const [condition, getRules] of Object.entries(conditions)) {
      const rules = getRules(data);
      const result = ValidationManager.validateField(
        data[condition as keyof T],
        rules,
      );
      errors.push(...result.errors);
      warnings.push(...result.warnings);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  };
};

// ===== BUSINESS LOGIC VALIDATION =====
export const BUSINESS_VALIDATION_RULES = {
  claimQuantityNotExceedDonation: (
    claimQuantity: number,
    donationQuantity: number,
  ) => ({
    validate: () => claimQuantity <= donationQuantity,
    message: 'Requested quantity cannot exceed available donation quantity',
  }),

  claimNotOnOwnDonation: (claimantId: string, donorId: string) => ({
    validate: () => claimantId !== donorId,
    message: 'Cannot claim your own donation',
  }),

  donationNotExpired: (availableUntil: string | Date) => ({
    validate: () => new Date(availableUntil) > new Date(),
    message: 'Cannot claim expired donation',
  }),

  userNotDeleted: (deletedAt: string | Date | null) => ({
    validate: () => !deletedAt,
    message: 'Cannot perform action on deleted user',
  }),

  userActive: (isActive: boolean) => ({
    validate: () => isActive,
    message: 'User account is not active',
  }),

  adminCannotDeleteSelf: (userId: string, adminId: string) => ({
    validate: () => userId !== adminId,
    message: 'Cannot delete your own account',
  }),

  adminCannotDeleteAdmin: (userRole: string) => ({
    validate: () => userRole !== 'ADMIN',
    message: 'Cannot delete admin users',
  }),
} as const;
