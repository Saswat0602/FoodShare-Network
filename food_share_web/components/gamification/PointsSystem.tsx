'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Star, 
  TrendingUp, 
  Gift, 
  Zap,
  Target,
  Award,
  Crown,
  Flame
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface UserStats {
  totalPoints: number;
  currentLevel: number;
  levelProgress: number;
  levelThreshold: number;
  nextLevel: number;
  streak: number;
  totalDonations: number;
  totalAchievements: number;
  rank: number;
  totalUsers: number;
}

interface PointsSystemProps {
  stats: UserStats;
  onClaimRewards?: () => void;
  className?: string;
}

const getLevelColor = (level: number) => {
  if (level >= 50) return 'text-purple-600 bg-purple-100';
  if (level >= 30) return 'text-blue-600 bg-blue-100';
  if (level >= 20) return 'text-green-600 bg-green-100';
  if (level >= 10) return 'text-yellow-600 bg-yellow-100';
  return 'text-gray-600 bg-gray-100';
};

const getLevelTitle = (level: number) => {
  if (level >= 50) return 'Legendary Hero';
  if (level >= 30) return 'Master Donor';
  if (level >= 20) return 'Community Champion';
  if (level >= 10) return 'Active Helper';
  return 'Newcomer';
};

const getLevelIcon = (level: number) => {
  if (level >= 50) return Crown;
  if (level >= 30) return Award;
  if (level >= 20) return TrendingUp;
  if (level >= 10) return Star;
  return Star;
};

export const PointsSystem = ({ 
  stats, 
  onClaimRewards,
  className 
}: PointsSystemProps) => {
  const LevelIcon = getLevelIcon(stats.currentLevel);
  const progressPercentage = (stats.levelProgress / stats.levelThreshold) * 100;

  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500 fill-current" />
          Points & Level
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Level and Progress */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={cn(
                "p-3 rounded-full",
                getLevelColor(stats.currentLevel)
              )}>
                <LevelIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  Level {stats.currentLevel}
                </h3>
                <p className="text-sm text-gray-600">
                  {getLevelTitle(stats.currentLevel)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-yellow-600">
                {stats.totalPoints}
              </div>
              <div className="text-sm text-gray-600">Total Points</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress to Level {stats.nextLevel}</span>
              <span className="font-medium">
                {stats.levelProgress} / {stats.levelThreshold}
              </span>
            </div>
            <Progress 
              value={progressPercentage} 
              className="h-3"
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.streak}
            </div>
            <div className="text-sm text-gray-600">Day Streak</div>
          </div>

          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Target className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.totalDonations}
            </div>
            <div className="text-sm text-gray-600">Donations</div>
          </div>

          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Award className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {stats.totalAchievements}
            </div>
            <div className="text-sm text-gray-600">Achievements</div>
          </div>

          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <TrendingUp className="w-5 h-5 text-yellow-500" />
            </div>
            <div className="text-2xl font-bold text-gray-900">
              #{stats.rank}
            </div>
            <div className="text-sm text-gray-600">of {stats.totalUsers}</div>
          </div>
        </div>

        {/* Rewards Section */}
        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-900">Available Rewards</h4>
            <Badge variant="secondary" className="text-xs">
              {stats.currentLevel >= 5 ? 'Available' : 'Locked'}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Gift className="w-5 h-5 text-green-500" />
                <div>
                  <div className="font-medium text-gray-900">Level 5 Reward</div>
                  <div className="text-sm text-gray-600">Unlock special badge</div>
                </div>
              </div>
              <Badge className={stats.currentLevel >= 5 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                {stats.currentLevel >= 5 ? 'Unlocked' : 'Locked'}
              </Badge>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-blue-500" />
                <div>
                  <div className="font-medium text-gray-900">Level 10 Reward</div>
                  <div className="text-sm text-gray-600">Get priority support</div>
                </div>
              </div>
              <Badge className={stats.currentLevel >= 10 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}>
                {stats.currentLevel >= 10 ? 'Unlocked' : 'Locked'}
              </Badge>
            </div>
          </div>

          {onClaimRewards && stats.currentLevel >= 5 && (
            <Button 
              onClick={onClaimRewards}
              className="w-full mt-4"
            >
              <Gift className="w-4 h-4 mr-2" />
              Claim Available Rewards
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
