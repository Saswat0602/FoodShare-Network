'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  Trophy, 
  Star, 
  Award, 
  Gift, 
  Lock, 
  CheckCircle, 
  Clock,
  TrendingUp,
  Users,
  Heart,
  Package,
  MapPin
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'donation' | 'social' | 'community' | 'special';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  progress: number;
  maxProgress: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  points: number;
  badge?: string;
}

interface AchievementCardProps {
  achievement: Achievement;
  onClaim?: (achievementId: string) => void;
  className?: string;
}

const getIconComponent = (icon: string) => {
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    trophy: Trophy,
    star: Star,
    award: Award,
    gift: Gift,
    lock: Lock,
    check: CheckCircle,
    clock: Clock,
    trending: TrendingUp,
    users: Users,
    heart: Heart,
    package: Package,
    map: MapPin,
  };
  
  return iconMap[icon] || Trophy;
};

const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case 'common':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'rare':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'epic':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    case 'legendary':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'donation':
      return 'bg-green-100 text-green-800';
    case 'social':
      return 'bg-blue-100 text-blue-800';
    case 'community':
      return 'bg-purple-100 text-purple-800';
    case 'special':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export const AchievementCard = ({ 
  achievement, 
  onClaim, 
  className 
}: AchievementCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const IconComponent = getIconComponent(achievement.icon);
  const progressPercentage = (achievement.progress / achievement.maxProgress) * 100;

  const handleClaim = () => {
    if (onClaim && achievement.isUnlocked) {
      onClaim(achievement.id);
    }
  };

  return (
    <Card 
      className={cn(
        "transition-all duration-300 hover:shadow-lg cursor-pointer",
        achievement.isUnlocked && "ring-2 ring-green-200",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-3 rounded-full transition-transform duration-300",
              achievement.isUnlocked 
                ? "bg-green-100 text-green-600" 
                : "bg-gray-100 text-gray-400",
              isHovered && "scale-110"
            )}>
              <IconComponent className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg font-semibold text-gray-900 truncate">
                {achievement.title}
              </CardTitle>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">
                {achievement.description}
              </p>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <Badge className={getRarityColor(achievement.rarity)}>
              {achievement.rarity.charAt(0).toUpperCase() + achievement.rarity.slice(1)}
            </Badge>
            <Badge className={getCategoryColor(achievement.category)}>
              {achievement.category.charAt(0).toUpperCase() + achievement.category.slice(1)}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-3">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">
                {achievement.progress} / {achievement.maxProgress}
              </span>
            </div>
            <Progress 
              value={progressPercentage} 
              className="h-2"
            />
          </div>

          {/* Points and Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500 fill-current" />
              <span className="text-sm font-medium text-gray-900">
                {achievement.points} points
              </span>
            </div>
            
            {achievement.isUnlocked ? (
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-600 font-medium">
                  Unlocked
                </span>
                {achievement.unlockedAt && (
                  <span className="text-xs text-gray-500">
                    {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-500">
                  Locked
                </span>
              </div>
            )}
          </div>

          {/* Claim Button */}
          {achievement.isUnlocked && onClaim && (
            <Button
              onClick={handleClaim}
              className="w-full"
              size="sm"
            >
              <Gift className="w-4 h-4 mr-2" />
              Claim Reward
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
