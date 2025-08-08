// Settings-related types
import { ReactElement } from 'react';
import { LucideIcon } from 'lucide-react';

export interface SettingItem {
  key: string;
  label: string;
  description?: string;
  type: 'toggle' | 'select' | 'input' | 'button' | 'navigation';
  value?: boolean | string | number;
  options?: { label: string; value: string }[];
  disabled?: boolean;
  action?: () => void;
}

export interface SettingGroup {
  title: string;
  icon: any; // Allow any icon type for now
  items: SettingItem[];
}

export interface UserSettings {
  notifications: {
    push: boolean;
    email: boolean;
    sms: boolean;
    newDonations: boolean;
    claimUpdates: boolean;
    pickupReminders: boolean;
  };
  privacy: {
    shareLocation: boolean;
    showProfile: boolean;
    allowContact: boolean;
    profileVisibility: 'public' | 'private' | 'limited';
  };
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    units: 'metric' | 'imperial';
    radius: number;
    autoAcceptClaims: boolean;
  };
  account: {
    email: string;
    phone?: string;
    twoFactorEnabled: boolean;
    emailVerified: boolean;
    phoneVerified: boolean;
  };
}

export type SettingValue = boolean | string | number;
export type SettingType = 'toggle' | 'select' | 'input' | 'button' | 'navigation';
