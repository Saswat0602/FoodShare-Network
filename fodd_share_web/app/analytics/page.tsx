"use client"

import { useState, useEffect } from "react"
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Package, 
  Heart, 
  Award,
  Calendar,
  MapPin,
  Star,
  Loader2
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Navigation } from "@/components/layout/navigation"
import { useAnalytics } from "@/hooks/useAnalytics"
import { useSelector } from "react-redux"
import { RootState } from "@/redux/store"

export default function AnalyticsPage() {
  const { user } = useSelector((state: RootState) => state.auth)
  const { analytics, loading, error, fetchAnalytics } = useAnalytics()
  const [timeRange, setTimeRange] = useState("30d")

  useEffect(() => {
    if (user) {
      fetchAnalytics({ timeRange })
    }
  }, [user, timeRange, fetchAnalytics])

  const stats = [
    {
      title: "Total Donations",
      value: analytics?.totalDonations || 0,
      icon: Package,
      color: "text-success",
      change: analytics?.donationsChange || 0,
    },
    {
      title: "Total Claims",
      value: analytics?.totalClaims || 0,
      icon: Heart,
      color: "text-warning",
      change: analytics?.claimsChange || 0,
    },
    {
      title: "Active Users",
      value: analytics?.activeUsers || 0,
      icon: Users,
      color: "text-info",
      change: analytics?.usersChange || 0,
    },
    {
      title: "Food Saved (lbs)",
      value: analytics?.totalFoodSaved || 0,
      icon: Award,
      color: "text-primary",
      change: analytics?.foodSavedChange || 0,
    },
  ]

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num.toString()
  }

  const formatChange = (change: number) => {
    const isPositive = change >= 0
    return {
      value: `${isPositive ? '+' : ''}${change.toFixed(1)}%`,
      color: isPositive ? 'text-success' : 'text-error'
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Analytics</h1>
          <p className="text-text-secondary">Track your impact and community statistics</p>
        </div>

        {/* Time Range Selector */}
        <div className="mb-8">
          <div className="flex gap-2">
            {[
              { value: "7d", label: "7 Days" },
              { value: "30d", label: "30 Days" },
              { value: "90d", label: "90 Days" },
              { value: "1y", label: "1 Year" },
            ].map((range) => (
              <button
                key={range.value}
                onClick={() => setTimeRange(range.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range.value
                    ? "bg-primary text-on-primary"
                    : "bg-surface text-text-secondary hover:text-text-primary"
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg">
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Stats Grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <Card key={index} className="card-hover">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-text-secondary">{stat.title}</p>
                      <p className="text-2xl font-bold text-text-primary">
                        {formatNumber(stat.value)}
                      </p>
                      {stat.change !== 0 && (
                        <p className={`text-sm ${formatChange(stat.change).color}`}>
                          {formatChange(stat.change).value} from last period
                        </p>
                      )}
                    </div>
                    <div className={`p-2 rounded-lg bg-surface ${stat.color}`}>
                      <stat.icon className="h-6 w-6" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Charts Section */}
        {!loading && analytics && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Donations Over Time */}
            <Card>
              <CardHeader>
                <CardTitle>Donations Over Time</CardTitle>
                <CardDescription>Number of donations created</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-divider rounded-lg">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 text-text-secondary mx-auto mb-2" />
                    <p className="text-text-secondary">Chart will be implemented</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Claims Over Time */}
            <Card>
              <CardHeader>
                <CardTitle>Claims Over Time</CardTitle>
                <CardDescription>Number of food items claimed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-divider rounded-lg">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 text-text-secondary mx-auto mb-2" />
                    <p className="text-text-secondary">Chart will be implemented</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Top Food Categories</CardTitle>
                <CardDescription>Most donated food types</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.topCategories?.map((category, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Package className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium text-text-primary capitalize">
                          {category.name}
                        </span>
                      </div>
                      <span className="text-text-secondary">{category.count} items</span>
                    </div>
                  )) || (
                    <div className="text-center py-8">
                      <Package className="h-8 w-8 text-text-secondary mx-auto mb-2" />
                      <p className="text-text-secondary">No category data available</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Community Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Community Activity</CardTitle>
                <CardDescription>Recent community engagement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.recentActivity?.map((activity, index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-surface rounded-full flex items-center justify-center">
                        <Users className="h-4 w-4 text-text-secondary" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-text-primary">{activity.description}</p>
                        <p className="text-xs text-text-secondary">{activity.time}</p>
                      </div>
                    </div>
                  )) || (
                    <div className="text-center py-8">
                      <Users className="h-8 w-8 text-text-secondary mx-auto mb-2" />
                      <p className="text-text-secondary">No recent activity</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Impact Metrics */}
        {!loading && analytics && (
          <div className="mt-8">
            <Card>
              <CardHeader>
                <CardTitle>Impact Metrics</CardTitle>
                <CardDescription>Your contribution to reducing food waste</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-success mb-2">
                      {formatNumber(analytics.foodWasteReduced || 0)} lbs
                    </div>
                    <p className="text-text-secondary">Food Waste Reduced</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-info mb-2">
                      {formatNumber(analytics.peopleHelped || 0)}
                    </div>
                    <p className="text-text-secondary">People Helped</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-warning mb-2">
                      {formatNumber(analytics.carbonFootprintReduced || 0)} kg
                    </div>
                    <p className="text-text-secondary">CO2 Emissions Saved</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
} 