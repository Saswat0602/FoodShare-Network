'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Trophy, 
  Medal, 
  Award, 
  Star, 
  TrendingUp,
  Users,
  Crown
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LeaderboardEntry {
  id: string;
  rank: number;
  userId: string;
  username: string;
  avatar?: string;
  points: number;
  achievements: number;
  donations: number;
  streak: number;
  level: number;
  isCurrentUser: boolean;
}

interface LeaderboardCardProps {
  entries: LeaderboardEntry[];
  title?: string;
  className?: string;
}

const getRankIcon = (rank: number) => {
  switch (rank) {
    case 1:
      return <Crown className="w-5 h-5 text-yellow-500 fill-current" />;
    case 2:
      return <Medal className="w-5 h-5 text-gray-400 fill-current" />;
    case 3:
      return <Award className="w-5 h-5 text-amber-600 fill-current" />;
    default:
      return <Trophy className="w-4 h-4 text-gray-400" />;
  }
};

const getRankColor = (rank: number) => {
  switch (rank) {
    case 1:
      return 'bg-gradient-to-r from-yellow-100 to-yellow-200 border-yellow-300';
    case 2:
      return 'bg-gradient-to-r from-gray-100 to-gray-200 border-gray-300';
    case 3:
      return 'bg-gradient-to-r from-amber-100 to-amber-200 border-amber-300';
    default:
      return 'bg-white border-gray-200';
  }
};

export const LeaderboardCard = ({ 
  entries, 
  title = "Leaderboard",
  className 
}: LeaderboardCardProps) => {
  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-yellow-500" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className={cn(
                "flex items-center gap-4 p-3 rounded-lg border transition-colors",
                getRankColor(entry.rank),
                entry.isCurrentUser && "ring-2 ring-blue-300 bg-blue-50"
              )}
            >
              {/* Rank */}
              <div className="flex items-center justify-center w-8 h-8">
                {getRankIcon(entry.rank)}
              </div>

              {/* Avatar */}
              <Avatar className="w-10 h-10">
                <AvatarImage src={entry.avatar} alt={entry.username} />
                <AvatarFallback className="bg-gray-200 text-gray-600">
                  {entry.username.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-gray-900 truncate">
                    {entry.username}
                  </h4>
                  {entry.isCurrentUser && (
                    <Badge variant="secondary" className="text-xs">
                      You
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-yellow-500 fill-current" />
                    <span>{entry.points} pts</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Award className="w-3 h-3 text-purple-500" />
                    <span>{entry.achievements}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-green-500" />
                    <span>Lvl {entry.level}</span>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="flex flex-col items-end gap-1">
                <div className="flex items-center gap-1 text-sm">
                  <Users className="w-3 h-3 text-blue-500" />
                  <span className="text-gray-600">{entry.donations}</span>
                </div>
                {entry.streak > 0 && (
                  <Badge variant="outline" className="text-xs">
                    🔥 {entry.streak} day streak
                  </Badge>
                )}
              </div>
            </div>
          ))}
        </div>

        {entries.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Trophy className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No leaderboard data available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
