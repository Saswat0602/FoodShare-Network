'use client';

import { useState } from 'react';
import UserAnalyticsDashboard from '../../components/analytics/UserAnalyticsDashboard';
import AnalyticsDashboard from '../../components/analytics/AnalyticsDashboard';
import ActionButton from '../../components/common/ActionButton';
import { BarChart3, User, Users, TrendingUp } from 'lucide-react';

export default function AnalyticsPage() {
  const [activeView, setActiveView] = useState<'overview' | 'personal' | 'community'>('personal');

  const views = [
    { id: 'overview' as const, label: 'Overview', icon: BarChart3, description: 'Platform insights' },
    { id: 'personal' as const, label: 'Personal', icon: User, description: 'Your analytics' },
    { id: 'community' as const, label: 'Community', icon: Users, description: 'Community stats' },
  ];

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <TrendingUp className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Analytics</h1>
            <p className="text-muted-foreground">
              Insights into food sharing impact and community engagement
            </p>
          </div>
        </div>

        {/* View Selector */}
        <div className="flex flex-wrap gap-2">
          {views.map((view) => {
            const Icon = view.icon;
            return (
              <ActionButton
                key={view.id}
                variant={activeView === view.id ? 'default' : 'outline'}
                onClick={() => setActiveView(view.id)}
                className="flex items-center gap-2"
              >
                <Icon className="h-4 w-4" />
                <span>{view.label}</span>
              </ActionButton>
            );
          })}
        </div>
      </div>

      {/* Analytics Dashboard */}
      <div>
        {activeView === 'personal' ? (
          <UserAnalyticsDashboard />
        ) : (
          <AnalyticsDashboard view={activeView} />
        )}
      </div>
    </div>
  );
}