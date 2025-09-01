'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useTheme } from 'next-themes';
import { 
  Settings, 
  User, 
  Bell, 
  Shield, 
  Globe, 
  Eye, 
  Moon, 
  Sun, 
  ChevronDown,
  ChevronRight,
  Trash2,
  Download,
  Upload,
  HelpCircle,
  LogOut,
  Monitor,
  Palette,
  Lock,
  Smartphone,
  Languages,
  Accessibility,
  Volume2,
  Zap,
  Database,
  AlertTriangle
} from 'lucide-react';
import { RootState } from '../../redux/store';
import Card from '../../components/common/Card';
import ActionButton from '../../components/common/ActionButton';
import FormInput from '../../components/common/FormInput';
import Modal from '../../components/common/Modal';
import { cn } from '../../lib/utils';
import { useToast } from '@/hooks/useToast';

interface SettingsSection {
  id: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  items: SettingItem[];
}

interface SettingItem {
  id: string;
  title: string;
  description: string;
  type: 'toggle' | 'select' | 'input' | 'button' | 'navigation';
  value?: boolean | string | number;
  options?: { label: string; value: string }[];
  action?: () => void;
  danger?: boolean;
}

export default function SettingsPage() {
  const { user } = useSelector((state: RootState) => state.auth);
  const { theme, setTheme } = useTheme();
  
  const [mounted, setMounted] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(['appearance']);
  const { success, info } = useToast();
  
  const [settings, setSettings] = useState({
    // Appearance
    theme: 'system',
    language: 'en',
    fontSize: 'medium',
    
    // Notifications
    pushNotifications: true,
    emailNotifications: true,
    smsNotifications: false,
    donationAlerts: true,
    claimUpdates: true,
    pickupReminders: true,
    communityUpdates: false,
    
    // Privacy
    profileVisibility: 'public',
    locationSharing: true,
    activityTracking: true,
    dataSharing: false,
    
    // Account
    twoFactorAuth: false,
    autoLogout: '30min',
    
    // Accessibility
    highContrast: false,
    largeText: false,
    reduceMotion: false,
    screenReader: false,
  });

  useEffect(() => {
    setMounted(true);
    // Load settings from localStorage or API
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      setSettings(prevSettings => ({ ...prevSettings, ...JSON.parse(savedSettings) }));
    }
  }, []);

  const updateSetting = (key: string, value: any) => {
    setSettings(prev => {
      const newSettings = { ...prev, [key]: value };
      localStorage.setItem('userSettings', JSON.stringify(newSettings));
      return newSettings;
    });
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const isSectionExpanded = (sectionId: string) => expandedSections.includes(sectionId);

  const settingsSections: SettingsSection[] = [
    {
      id: 'appearance',
      title: 'Appearance',
      icon: Palette,
      items: [
        {
          id: 'theme',
          title: 'Theme',
          description: 'Choose your preferred theme',
          type: 'select',
          value: settings.theme,
          options: [
            { label: 'System', value: 'system' },
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
          ],
        },
        {
          id: 'language',
          title: 'Language',
          description: 'Select your preferred language',
          type: 'select',
          value: settings.language,
          options: [
            { label: 'English', value: 'en' },
            { label: 'Spanish', value: 'es' },
            { label: 'French', value: 'fr' },
            { label: 'German', value: 'de' },
          ],
        },
        {
          id: 'fontSize',
          title: 'Font Size',
          description: 'Adjust text size for better readability',
          type: 'select',
          value: settings.fontSize,
          options: [
            { label: 'Small', value: 'small' },
            { label: 'Medium', value: 'medium' },
            { label: 'Large', value: 'large' },
          ],
        },
      ],
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: Bell,
      items: [
        {
          id: 'pushNotifications',
          title: 'Push Notifications',
          description: 'Receive push notifications on your device',
          type: 'toggle',
          value: settings.pushNotifications,
        },
        {
          id: 'emailNotifications',
          title: 'Email Notifications',
          description: 'Receive notifications via email',
          type: 'toggle',
          value: settings.emailNotifications,
        },
        {
          id: 'smsNotifications',
          title: 'SMS Notifications',
          description: 'Receive notifications via SMS',
          type: 'toggle',
          value: settings.smsNotifications,
        },
        {
          id: 'donationAlerts',
          title: 'Donation Alerts',
          description: 'Notifications about new donations',
          type: 'toggle',
          value: settings.donationAlerts,
        },
        {
          id: 'claimUpdates',
          title: 'Claim Updates',
          description: 'Updates about your claims',
          type: 'toggle',
          value: settings.claimUpdates,
        },
        {
          id: 'pickupReminders',
          title: 'Pickup Reminders',
          description: 'Reminders for scheduled pickups',
          type: 'toggle',
          value: settings.pickupReminders,
        },
        {
          id: 'communityUpdates',
          title: 'Community Updates',
          description: 'News and updates from the community',
          type: 'toggle',
          value: settings.communityUpdates,
        },
      ],
    },
    {
      id: 'privacy',
      title: 'Privacy & Security',
      icon: Shield,
      items: [
        {
          id: 'profileVisibility',
          title: 'Profile Visibility',
          description: 'Control who can see your profile',
          type: 'select',
          value: settings.profileVisibility,
          options: [
            { label: 'Public', value: 'public' },
            { label: 'Community Only', value: 'community' },
            { label: 'Private', value: 'private' },
          ],
        },
        {
          id: 'locationSharing',
          title: 'Location Sharing',
          description: 'Share your location for better matching',
          type: 'toggle',
          value: settings.locationSharing,
        },
        {
          id: 'activityTracking',
          title: 'Activity Tracking',
          description: 'Track your food sharing activities',
          type: 'toggle',
          value: settings.activityTracking,
        },
        {
          id: 'dataSharing',
          title: 'Data Sharing',
          description: 'Share anonymized data for research',
          type: 'toggle',
          value: settings.dataSharing,
        },
        {
          id: 'twoFactorAuth',
          title: 'Two-Factor Authentication',
          description: 'Add an extra layer of security',
          type: 'toggle',
          value: settings.twoFactorAuth,
        },
        {
          id: 'manageData',
          title: 'Manage Your Data',
          description: 'Download or delete your data',
          type: 'navigation',
          action: () => setIsPrivacyModalOpen(true),
        },
      ],
    },
    {
      id: 'account',
      title: 'Account',
      icon: User,
      items: [
        {
          id: 'editProfile',
          title: 'Edit Profile',
          description: 'Update your profile information',
          type: 'navigation',
          action: () => setIsProfileModalOpen(true),
        },
        {
          id: 'autoLogout',
          title: 'Auto Logout',
          description: 'Automatically logout after inactivity',
          type: 'select',
          value: settings.autoLogout,
          options: [
            { label: '15 minutes', value: '15min' },
            { label: '30 minutes', value: '30min' },
            { label: '1 hour', value: '1hour' },
            { label: 'Never', value: 'never' },
          ],
        },
        {
          id: 'changePassword',
          title: 'Change Password',
          description: 'Update your account password',
          type: 'navigation',
          action: () => console.log('Change password'),
        },
        {
          id: 'deleteAccount',
          title: 'Delete Account',
          description: 'Permanently delete your account',
          type: 'button',
          danger: true,
          action: () => console.log('Delete account'),
        },
      ],
    },
    {
      id: 'accessibility',
      title: 'Accessibility',
      icon: Accessibility,
      items: [
        {
          id: 'highContrast',
          title: 'High Contrast',
          description: 'Increase contrast for better visibility',
          type: 'toggle',
          value: settings.highContrast,
        },
        {
          id: 'largeText',
          title: 'Large Text',
          description: 'Increase text size throughout the app',
          type: 'toggle',
          value: settings.largeText,
        },
        {
          id: 'reduceMotion',
          title: 'Reduce Motion',
          description: 'Minimize animations and transitions',
          type: 'toggle',
          value: settings.reduceMotion,
        },
        {
          id: 'screenReader',
          title: 'Screen Reader Support',
          description: 'Enable enhanced screen reader compatibility',
          type: 'toggle',
          value: settings.screenReader,
        },
      ],
    },
    {
      id: 'help',
      title: 'Help & Support',
      icon: HelpCircle,
      items: [
        {
          id: 'helpCenter',
          title: 'Help Center',
          description: 'Browse frequently asked questions',
          type: 'navigation',
          action: () => window.open('/help', '_blank'),
        },
        {
          id: 'contactSupport',
          title: 'Contact Support',
          description: 'Get help from our support team',
          type: 'navigation',
          action: () => window.open('mailto:support@foodshare.com'),
        },
        {
          id: 'reportBug',
          title: 'Report a Bug',
          description: 'Help us improve by reporting issues',
          type: 'navigation',
          action: () => console.log('Report bug'),
        },
        {
          id: 'aboutApp',
          title: 'About FoodShare',
          description: 'Learn more about our mission',
          type: 'navigation',
          action: () => console.log('About app'),
        },
      ],
    },
  ];

  const renderSettingItem = (item: SettingItem) => {
    switch (item.type) {
      case 'toggle':
        return (
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="font-medium text-sm">{item.title}</div>
              <div className="text-xs text-muted-foreground mt-1">{item.description}</div>
            </div>
            <div className="ml-4">
              <button
                onClick={() => updateSetting(item.id, !item.value)}
                className={cn(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  item.value ? 'bg-primary' : 'bg-muted'
                )}
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    item.value ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
            </div>
          </div>
        );
      
      case 'select':
        return (
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="font-medium text-sm">{item.title}</div>
              <div className="text-xs text-muted-foreground mt-1">{item.description}</div>
            </div>
            <div className="ml-4">
              <select
                value={item.value}
                onChange={(e) => updateSetting(item.id, e.target.value)}
                className="px-3 py-1 text-sm border border-border rounded-md bg-background focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                {item.options?.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        );
      
      case 'navigation':
        return (
          <button
            onClick={item.action}
            className="w-full text-left hover:bg-muted/50 p-3 rounded-lg transition-colors"
          >
            <div className="font-medium text-sm">{item.title}</div>
            <div className="text-xs text-muted-foreground mt-1">{item.description}</div>
          </button>
        );
      
      case 'button':
        return (
          <button
            onClick={item.action}
            className={cn(
              'w-full text-left p-3 rounded-lg transition-colors',
              item.danger
                ? 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                : 'hover:bg-muted/50'
            )}
          >
            <div className="font-medium text-sm">{item.title}</div>
            <div className="text-xs text-muted-foreground mt-1">{item.description}</div>
          </button>
        );
      
      default:
        return null;
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">Settings</h1>
              <p className="text-muted-foreground text-lg">Customize your FoodShare experience</p>
            </div>
          </div>
        </div>

        {/* Settings Sections */}
        <div className="max-w-4xl space-y-4">
          {settingsSections.map((section) => (
            <Card key={section.id} className="shadow-sm border border-border">
              <div
                className="p-4 cursor-pointer hover:bg-muted/30 transition-colors"
                onClick={() => toggleSection(section.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <section.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{section.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {section.items.length} setting{section.items.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: isSectionExpanded(section.id) ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </motion.div>
                </div>
              </div>

              <AnimatePresence>
                {isSectionExpanded(section.id) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-4 border-t border-border pt-4">
                      {section.items.map((item) => (
                        <div key={item.id} className="py-2">
                          {renderSettingItem(item)}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          ))}
        </div>

        {/* Modals */}
        <Modal
          isOpen={isProfileModalOpen}
          onClose={() => setIsProfileModalOpen(false)}
          title="Edit Profile"
        >
          <div className="space-y-4">
            <p>Profile editing functionality will be implemented here.</p>
            <ActionButton onClick={() => setIsProfileModalOpen(false)}>
              Close
            </ActionButton>
          </div>
        </Modal>

        <Modal
          isOpen={isPrivacyModalOpen}
          onClose={() => setIsPrivacyModalOpen(false)}
          title="Privacy & Data Management"
        >
          <div className="space-y-4">
            <p>Privacy and data management functionality will be implemented here.</p>
            <ActionButton onClick={() => setIsPrivacyModalOpen(false)}>
              Close
            </ActionButton>
          </div>
        </Modal>
      </main>
    </div>
  );
}
