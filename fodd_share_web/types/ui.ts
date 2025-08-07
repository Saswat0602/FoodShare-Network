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
    border: string;
    disabled: string;
    shadow: string;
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