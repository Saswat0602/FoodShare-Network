import { 
  Package, 
  Heart, 
  Award, 
  Star, 
  Shield, 
  Bell, 
  Globe,
  LucideIcon
} from "lucide-react"

export interface StatItem {
  label: string
  value: number | string
  icon: LucideIcon
  className: string
}

export interface AchievementItem {
  id: number
  name: string
  description: string
  icon: LucideIcon
  earned: boolean
  color: string
  bgColor: string
}

export interface QuickActionItem {
  name: string
  description: string
  icon: LucideIcon
  href: string
  color: string
  bgColor: string
  hoverColor: string
}

export const createStatsData = (userData: {
  totalDonations: number
  totalClaims: number
  totalFoodSaved: string
  rating: number
}): StatItem[] => [
  { 
    label: "Donations Made", 
    value: userData.totalDonations, 
    icon: Package,
    className: "stats-card-donations"
  },
  { 
    label: "Claims Received", 
    value: userData.totalClaims, 
    icon: Heart,
    className: "stats-card-claims"
  },
  { 
    label: "Food Saved", 
    value: userData.totalFoodSaved, 
    icon: Award,
    className: "stats-card-food"
  },
  { 
    label: "Rating", 
    value: `${userData.rating}/5`, 
    icon: Star,
    className: "stats-card-rating"
  },
]

export const achievements: AchievementItem[] = [
  { 
    id: 1, 
    name: "First Donation", 
    description: "Made your first food donation", 
    icon: Package, 
    earned: true,
    color: "text-green-600 dark:text-green-400",
    bgColor: "bg-green-50 dark:bg-green-900/40"
  },
  { 
    id: 2, 
    name: "Community Helper", 
    description: "Donated 10+ items", 
    icon: Heart, 
    earned: true,
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-50 dark:bg-red-900/40"
  },
  { 
    id: 3, 
    name: "Top Rated", 
    description: "Achieved 4.5+ star rating", 
    icon: Star, 
    earned: true,
    color: "text-yellow-600 dark:text-yellow-400",
    bgColor: "bg-yellow-50 dark:bg-yellow-900/40"
  },
  { 
    id: 4, 
    name: "Food Hero", 
    description: "Saved 100+ lbs of food", 
    icon: Award, 
    earned: false,
    color: "text-gray-400 dark:text-gray-500",
    bgColor: "bg-gray-50 dark:bg-gray-800/50"
  },
]

export const quickActions: QuickActionItem[] = [
  {
    name: "Privacy Settings",
    description: "Manage your privacy preferences",
    icon: Shield,
    href: "/settings/privacy",
    color: "text-blue-600 dark:text-blue-400",
    bgColor: "bg-blue-50 dark:bg-blue-900/40",
    hoverColor: "hover:bg-blue-100 dark:hover:bg-blue-900/60"
  },
  {
    name: "Notifications",
    description: "Configure notification settings",
    icon: Bell,
    href: "/settings/notifications",
    color: "text-purple-600 dark:text-purple-400",
    bgColor: "bg-purple-50 dark:bg-purple-900/40",
    hoverColor: "hover:bg-purple-100 dark:hover:bg-purple-900/60"
  },
  {
    name: "Language & Region",
    description: "Set your language and region",
    icon: Globe,
    href: "/settings/language",
    color: "text-indigo-600 dark:text-indigo-400",
    bgColor: "bg-indigo-50 dark:bg-indigo-900/40",
    hoverColor: "hover:bg-indigo-100 dark:hover:bg-indigo-900/60"
  },
  {
    name: "Security",
    description: "Manage account security",
    icon: Shield,
    href: "/settings/security",
    color: "text-red-600 dark:text-red-400",
    bgColor: "bg-red-50 dark:bg-red-900/40",
    hoverColor: "hover:bg-red-100 dark:hover:bg-red-900/60"
  },
]
