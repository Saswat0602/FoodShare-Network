'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/useToast';
import { AchievementCard, Achievement } from '@/components/gamification/AchievementCard';
import { LeaderboardCard, LeaderboardEntry } from '@/components/gamification/LeaderboardCard';
import { PointsSystem, UserStats } from '@/components/gamification/PointsSystem';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Trophy, 
  Star, 
  Award, 
  TrendingUp,
  Gift,
  Zap,
  Target,
  Users,
  Crown,
  Flame
} from 'lucide-react';

// Mock data - replace with real API calls
const mockAchievements: Achievement[] = [
  {
    id: '1',
    title: 'First Donation',
    description: 'Make your first food donation to help someone in need',
    icon: 'gift',
    category: 'donation',
    rarity: 'common',
    progress: 1,
    maxProgress: 1,
    isUnlocked: true,
    unlockedAt: '2024-01-15T10:30:00Z',
    points: 50,
    badge: 'first-donation'
  },
  {
    id: '2',
    title: 'Generous Donor',
    description: 'Donate food 10 times to earn this achievement',
    icon: 'heart',
    category: 'donation',
    rarity: 'rare',
    progress: 7,
    maxProgress: 10,
    isUnlocked: false,
    points: 200,
    badge: 'generous-donor'
  },
  {
    id: '3',
    title: 'Community Helper',
    description: 'Help 5 different people with food donations',
    icon: 'users',
    category: 'community',
    rarity: 'epic',
    progress: 3,
    maxProgress: 5,
    isUnlocked: false,
    points: 500,
    badge: 'community-helper'
  },
  {
    id: '4',
    title: 'Streak Master',
    description: 'Maintain a 7-day donation streak',
    icon: 'flame',
    category: 'special',
    rarity: 'legendary',
    progress: 4,
    maxProgress: 7,
    isUnlocked: false,
    points: 1000,
    badge: 'streak-master'
  },
  {
    id: '5',
    title: 'Social Butterfly',
    description: 'Interact with 20 posts in the social feed',
    icon: 'trending',
    category: 'social',
    rarity: 'common',
    progress: 15,
    maxProgress: 20,
    isUnlocked: false,
    points: 150,
    badge: 'social-butterfly'
  },
  {
    id: '6',
    title: 'Perfect Rating',
    description: 'Receive 10 perfect 5-star ratings',
    icon: 'star',
    category: 'community',
    rarity: 'rare',
    progress: 8,
    maxProgress: 10,
    isUnlocked: false,
    points: 300,
    badge: 'perfect-rating'
  }
];

const mockLeaderboard: LeaderboardEntry[] = [
  {
    id: '1',
    rank: 1,
    userId: 'user1',
    username: 'Sarah Johnson',
    avatar: '/avatars/sarah.jpg',
    points: 2850,
    achievements: 12,
    donations: 45,
    streak: 15,
    level: 28,
    isCurrentUser: false
  },
  {
    id: '2',
    rank: 2,
    userId: 'user2',
    username: 'Mike Chen',
    avatar: '/avatars/mike.jpg',
    points: 2420,
    achievements: 10,
    donations: 38,
    streak: 12,
    level: 24,
    isCurrentUser: false
  },
  {
    id: '3',
    rank: 3,
    userId: 'current',
    username: 'You',
    avatar: '/avatars/current.jpg',
    points: 2180,
    achievements: 8,
    donations: 32,
    streak: 8,
    level: 22,
    isCurrentUser: true
  },
  {
    id: '4',
    rank: 4,
    userId: 'user4',
    username: 'Emma Davis',
    avatar: '/avatars/emma.jpg',
    points: 1950,
    achievements: 7,
    donations: 28,
    streak: 6,
    level: 20,
    isCurrentUser: false
  },
  {
    id: '5',
    rank: 5,
    userId: 'user5',
    username: 'Alex Rodriguez',
    avatar: '/avatars/alex.jpg',
    points: 1720,
    achievements: 6,
    donations: 25,
    streak: 5,
    level: 18,
    isCurrentUser: false
  }
];

const mockUserStats: UserStats = {
  totalPoints: 2180,
  currentLevel: 22,
  levelProgress: 180,
  levelThreshold: 200,
  nextLevel: 23,
  streak: 8,
  totalDonations: 32,
  totalAchievements: 8,
  rank: 3,
  totalUsers: 1250
};

export default function GamificationPage() {
  const { showToast } = useToast();
  const [achievements, setAchievements] = useState<Achievement[]>(mockAchievements);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(mockLeaderboard);
  const [userStats, setUserStats] = useState<UserStats>(mockUserStats);
  const [isLoading, setIsLoading] = useState(false);

  const handleClaimAchievement = async (achievementId: string) => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update achievement
      setAchievements(prev => prev.map(achievement => 
        achievement.id === achievementId 
          ? { ...achievement, isUnlocked: true, unlockedAt: new Date().toISOString() }
          : achievement
      ));

      // Update user stats
      const achievement = achievements.find(a => a.id === achievementId);
      if (achievement) {
        setUserStats(prev => ({
          ...prev,
          totalPoints: prev.totalPoints + achievement.points,
          totalAchievements: prev.totalAchievements + 1
        }));
      }

      showToast({ 
        message: `Achievement "${achievement?.title}" claimed! +${achievement?.points} points`, 
        type: 'success' 
      });
    } catch (error) {
      showToast({ 
        message: 'Failed to claim achievement. Please try again.', 
        type: 'destructive' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimRewards = async () => {
    setIsLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      showToast({ 
        message: 'Rewards claimed successfully! Check your profile for new badges.', 
        type: 'success' 
      });
    } catch (error) {
      showToast({ 
        message: 'Failed to claim rewards. Please try again.', 
        type: 'destructive' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  const unlockedAchievements = achievements.filter(a => a.isUnlocked);
  const lockedAchievements = achievements.filter(a => !a.isUnlocked);
  const totalAchievements = achievements.length;
  const unlockedCount = unlockedAchievements.length;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Gamification Center
        </h1>
        <p className="text-gray-600">
          Track your progress, earn achievements, and compete with the community
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Points System */}
        <div className="lg:col-span-1">
          <PointsSystem 
            stats={userStats}
            onClaimRewards={handleClaimRewards}
          />
        </div>

        {/* Achievement Summary */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-yellow-500" />
                Achievement Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {unlockedCount}
                  </div>
                  <div className="text-sm text-gray-600">Unlocked</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {totalAchievements - unlockedCount}
                  </div>
                  <div className="text-sm text-gray-600">Remaining</div>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.round((unlockedCount / totalAchievements) * 100)}%
                  </div>
                  <div className="text-sm text-gray-600">Complete</div>
                </div>
                <div className="text-center p-4 bg-yellow-50 rounded-lg">
                  <div className="text-2xl font-bold text-yellow-600">
                    {userStats.totalPoints}
                  </div>
                  <div className="text-sm text-gray-600">Total Points</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Tabs for Achievements and Leaderboard */}
      <Tabs defaultValue="achievements" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="achievements" className="flex items-center gap-2">
            <Award className="w-4 h-4" />
            Achievements
          </TabsTrigger>
          <TabsTrigger value="leaderboard" className="flex items-center gap-2">
            <Crown className="w-4 h-4" />
            Leaderboard
          </TabsTrigger>
        </TabsList>

        <TabsContent value="achievements" className="space-y-6">
          {/* Achievement Categories */}
          <div className="flex flex-wrap gap-2">
            <Badge variant="default" className="cursor-pointer">
              All ({totalAchievements})
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Unlocked ({unlockedCount})
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Locked ({totalAchievements - unlockedCount})
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Donation ({achievements.filter(a => a.category === 'donation').length})
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Social ({achievements.filter(a => a.category === 'social').length})
            </Badge>
            <Badge variant="outline" className="cursor-pointer">
              Community ({achievements.filter(a => a.category === 'community').length})
            </Badge>
          </div>

          {/* Achievements Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                onClaim={handleClaimAchievement}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Global Leaderboard */}
            <LeaderboardCard
              entries={leaderboard}
              title="Global Leaderboard"
            />

            {/* Weekly Leaderboard */}
            <LeaderboardCard
              entries={leaderboard.slice(0, 5).map((entry, index) => ({
                ...entry,
                rank: index + 1
              }))}
              title="Weekly Leaderboard"
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
