'use client';

import { motion } from 'framer-motion';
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
    
  Trash2,
  Download,
  Upload,
  HelpCircle,
  LogOut,
  ChevronRight,
    
  Monitor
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
  icon: React.ComponentType<{ className?: string }>; // Allow React component types with className prop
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
  // const dispatch = useDispatch<AppDispatch>();
  const { user } = useSelector((state: RootState) => state.auth);
  const { theme, setTheme } = useTheme();
  
  const [mounted, setMounted] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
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

  const updateSetting = (key: string, value: boolean | string | number) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('userSettings', JSON.stringify(newSettings));
    
    // Handle theme changes
    if (key === 'theme') {
      setTheme(value as 'light' | 'dark' | 'system');
      success('Theme updated successfully!');
    } else {
      info('Setting updated successfully!');
    }
  };

  const settingsSections: SettingsSection[] = [
    {
      id: 'appearance',
      title: 'Appearance',
      icon: Eye,
      items: [
        {
          id: 'theme',
          title: 'Theme',
          description: 'Choose your preferred color scheme',
          type: 'select',
          value: settings.theme,
          options: [
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
            { label: 'System', value: 'system' },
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
          description: 'Receive notifications in your browser',
          type: 'toggle',
          value: settings.pushNotifications,
        },
        {
          id: 'emailNotifications',
          title: 'Email Notifications',
          description: 'Receive updates via email',
          type: 'toggle',
          value: settings.emailNotifications,
        },
        {
          id: 'smsNotifications',
          title: 'SMS Notifications',
          description: 'Receive important updates via SMS',
          type: 'toggle',
          value: settings.smsNotifications,
        },
        {
          id: 'donationAlerts',
          title: 'New Donation Alerts',
          description: 'Get notified when new food is available',
          type: 'toggle',
          value: settings.donationAlerts,
        },
        {
          id: 'claimUpdates',
          title: 'Claim Updates',
          description: 'Updates about your food claims',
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
      icon: Globe,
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
              <div className="font-medium">{item.title}</div>
              <div className="text-sm text-muted-foreground">{item.description}</div>
            </div>
            <div className="ml-4">
              <button
                onClick={() => updateSetting(item.id, !item.value)}
                className={cn(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  item.value ? 'bg-primary' : 'bg-gray-300'
                )}
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 rounded-full bg-white transition-transform',
                    item.value ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
            </div>
          </div>
        );

      case 'select':
        return (
          <div className="space-y-2">
            <div className="font-medium">{item.title}</div>
            <div className="text-sm text-muted-foreground">{item.description}</div>
            <select
              value={String(item.value || '')}
              onChange={(e) => updateSetting(item.id, e.target.value)}
              className="w-full border border-input bg-background px-3 py-2 rounded-md text-sm"
            >
              {item.options?.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        );

      case 'navigation':
      case 'button':
        return (
          <button
            onClick={item.action}
            className={cn(
              'w-full flex items-center justify-between p-3 rounded-lg transition-colors',
              item.danger
                ? 'text-red-600 hover:bg-red-50'
                : 'text-foreground hover:bg-muted/50'
            )}
          >
            <div className="text-left">
              <div className="font-medium">{item.title}</div>
              <div className="text-sm text-muted-foreground">{item.description}</div>
            </div>
            {item.type === 'navigation' && (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        );

      default:
        return null;
    }
  };

  const ThemeIcon = () => {
    if (!mounted) return <Monitor className="h-5 w-5" />;
    
    switch (theme) {
      case 'light':
        return <Sun className="h-5 w-5" />;
      case 'dark':
        return <Moon className="h-5 w-5" />;
      default:
        return <Monitor className="h-5 w-5" />;
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  if (!mounted) {
    return <div>Loading...</div>;
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="container mx-auto px-4 py-8 space-y-6"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800">
            <Settings className="h-6 w-6 text-gray-600 dark:text-gray-300" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground">
              Manage your account and app preferences
            </p>
          </div>
        </div>

        {/* Quick Theme Toggle */}
        <Card className="bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-900/20 dark:to-green-900/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ThemeIcon />
              <div>
                <div className="font-medium">Current Theme</div>
                <div className="text-sm text-muted-foreground capitalize">
                  {theme} mode
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <ActionButton
                variant={theme === 'light' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('light')}
              >
                <Sun className="h-4 w-4 mr-2" />
                Light
              </ActionButton>
              <ActionButton
                variant={theme === 'dark' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('dark')}
              >
                <Moon className="h-4 w-4 mr-2" />
                Dark
              </ActionButton>
              <ActionButton
                variant={theme === 'system' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTheme('system')}
              >
                <Monitor className="h-4 w-4 mr-2" />
                Auto
              </ActionButton>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Settings Sections */}
      <motion.div variants={itemVariants} className="space-y-6">
        {settingsSections.map((section, sectionIndex) => {
          const Icon = section.icon;
          
          return (
            <motion.div
              key={section.id}
              variants={itemVariants}
              transition={{ delay: sectionIndex * 0.1 }}
            >
              <Card>
                <div className="space-y-4">
                  {/* Section Header */}
                  <div className="flex items-center gap-3 pb-4 border-b">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <h2 className="text-xl font-semibold">{section.title}</h2>
                  </div>

                  {/* Section Items */}
                  <div className="space-y-4">
                    {section.items.map((item) => (
                      <div key={item.id} className="p-3 rounded-lg border">
                        {renderSettingItem(item)}
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Logout Button */}
      <motion.div variants={itemVariants}>
        <Card className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
          <button
            onClick={() => console.log('Logout')}
            className="w-full flex items-center justify-center gap-3 p-4 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
          >
            <LogOut className="h-5 w-5" />
            <span className="font-medium">Sign Out</span>
          </button>
        </Card>
      </motion.div>

      {/* Profile Edit Modal */}
      <Modal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        title="Edit Profile"
        description="Update your profile information"
      >
        <div className="space-y-4">
          <FormInput
            label="Full Name"
            value={user?.fullName || ''}
            onChange={() => {}}
            placeholder="Enter your full name"
          />
          <FormInput
            label="Email"
            type="email"
            value={user?.email || ''}
            onChange={() => {}}
            placeholder="Enter your email"
          />
          <FormInput
            label="Phone"
            type="tel"
            value={user?.phone || ''}
            onChange={() => {}}
            placeholder="Enter your phone number"
          />
          <FormInput
            label="Bio"
            type="textarea"
            value=""
            onChange={() => {}}
            placeholder="Tell us about yourself..."
            rows={3}
          />
          <div className="flex gap-3 pt-4">
            <ActionButton className="flex-1">
              Save Changes
            </ActionButton>
            <ActionButton
              variant="outline"
              onClick={() => setIsProfileModalOpen(false)}
            >
              Cancel
            </ActionButton>
          </div>
        </div>
      </Modal>

      {/* Privacy Modal */}
      <Modal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        title="Privacy & Data"
        description="Manage your data and privacy settings"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ActionButton variant="outline" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Download My Data
            </ActionButton>
            <ActionButton variant="outline" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Export Settings
            </ActionButton>
          </div>
          
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div className="text-sm">
                <div className="font-medium text-yellow-800 dark:text-yellow-200">
                  Data Protection
                </div>
                <div className="text-yellow-700 dark:text-yellow-300 mt-1">
                  Your data is encrypted and stored securely. We never share personal information without your consent.
                </div>
              </div>
            </div>
          </div>

          <ActionButton
            variant="outline"
            className="w-full text-red-600 border-red-200 hover:bg-red-50 dark:text-red-400 dark:border-red-800 dark:hover:bg-red-900/20"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Request Account Deletion
          </ActionButton>
        </div>
      </Modal>
    </motion.div>
  );
}
