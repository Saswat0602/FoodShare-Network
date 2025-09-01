// Common form types for the application

export interface FormFieldChangeEvent {
  target: {
    name: string;
    value: string | number | boolean;
  };
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface FormTimeSlot {
  date: string;
  startTime: string;
  endTime: string;
  label?: string;
  value?: string;
}

export interface GenericFormData {
  [key: string]: unknown;
}

export interface ScheduleFormData {
  selectedDate: string;
  selectedTimeSlot: FormTimeSlot | null;
  notes: string;
  contactInfo: {
    phone: string;
    preferredContact: 'phone' | 'email' | 'app';
  };
}

export interface SettingsFormData {
  notifications: {
    push: boolean;
    email: boolean;
    sms: boolean;
  };
  privacy: {
    shareLocation: boolean;
    showProfile: boolean;
    allowContact: boolean;
  };
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    units: 'metric' | 'imperial';
  };
}

export interface FilterOptions {
  category?: string;
  location?: string;
  availability?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FormSearchFilters {
  query: string;
  type: 'all' | 'donations' | 'users' | 'claims';
  location?: string;
  radius?: number;
  categories?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface EventHandlers {
  onChange?: (field: string, value: unknown) => void;
  onSubmit?: (data: GenericFormData) => void | Promise<void>;
  onCancel?: () => void;
  onReset?: () => void;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface FormState {
  isLoading: boolean;
  isSubmitting: boolean;
  errors: ValidationError[];
  isDirty: boolean;
  isValid: boolean;
}
