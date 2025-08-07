"use client"

import { useState } from "react"
import Link from "next/link"
import { 
  Plus, 
  Search, 
  Heart, 
  Package, 
  Users, 
  TrendingUp, 
  MapPin, 
  Clock,
  Star,
  Calendar
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/layout/navigation"

// Mock data
const stats = [
  { title: "Total Donations", value: "24", icon: Package, color: "text-success" },
  { title: "Active Claims", value: "8", icon: Heart, color: "text-warning" },
  { title: "Community Members", value: "156", icon: Users, color: "text-info" },
  { title: "Food Saved (lbs)", value: "1,234", icon: TrendingUp, color: "text-primary" },
]

const recentDonations = [
  {
    id: 1,
    title: "Fresh Vegetables",
    description: "Organic carrots, tomatoes, and lettuce",
    location: "Downtown Market",
    time: "2 hours ago",
    status: "available",
    image: "/api/placeholder/80/80"
  },
  {
    id: 2,
    title: "Bread & Pastries",
    description: "Freshly baked bread and croissants",
    location: "Central Bakery",
    time: "4 hours ago",
    status: "claimed",
    image: "/api/placeholder/80/80"
  },
  {
    id: 3,
    title: "Canned Goods",
    description: "Various canned vegetables and fruits",
    location: "Community Center",
    time: "6 hours ago",
    status: "delivered",
    image: "/api/placeholder/80/80"
  },
]

const upcomingPickups = [
  {
    id: 1,
    title: "Fruits & Vegetables",
    donor: "Sarah Johnson",
    time: "Today, 3:00 PM",
    location: "123 Main St, Downtown"
  },
  {
    id: 2,
    title: "Bread & Dairy",
    donor: "Mike Chen",
    time: "Tomorrow, 10:00 AM",
    location: "456 Oak Ave, Midtown"
  }
]

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState("")

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "badge-success"
      case "claimed": return "badge-warning"
      case "delivered": return "badge-info"
      default: return "badge-error"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "available": return "Available"
      case "claimed": return "Claimed"
      case "delivered": return "Delivered"
      default: return "Unknown"
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Dashboard</h1>
          <p className="text-text-secondary">Welcome back! Here's what's happening in your community.</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
            <Input
              placeholder="Search for food items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="card-hover">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-text-secondary">{stat.title}</p>
                    <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
                  </div>
                  <div className={`p-2 rounded-lg bg-surface ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>What would you like to do today?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link href="/donations/create">
                <Button className="w-full justify-start">
                  <Plus className="mr-2 h-4 w-4" />
                  Create Donation
                </Button>
              </Link>
              <Link href="/claims/create">
                <Button variant="outline" className="w-full justify-start">
                  <Heart className="mr-2 h-4 w-4" />
                  Find Food
                </Button>
              </Link>
              <Link href="/schedule">
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="mr-2 h-4 w-4" />
                  View Schedule
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upcoming Pickups</CardTitle>
              <CardDescription>Your scheduled pickups</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {upcomingPickups.map((pickup) => (
                <div key={pickup.id} className="flex items-center space-x-3 p-3 rounded-lg bg-surface">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Package className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-text-primary">{pickup.title}</p>
                    <p className="text-sm text-text-secondary">{pickup.donor}</p>
                    <div className="flex items-center space-x-2 text-xs text-text-secondary mt-1">
                      <Clock className="h-3 w-3" />
                      <span>{pickup.time}</span>
                      <MapPin className="h-3 w-3" />
                      <span>{pickup.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Recent Donations */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Donations</CardTitle>
                <CardDescription>Latest food items shared in your community</CardDescription>
              </div>
              <Link href="/donations">
                <Button variant="outline" size="sm">
                  View All
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentDonations.map((donation) => (
                <Link key={donation.id} href={`/donations/${donation.id}`}>
                  <Card className="card-hover">
                    <CardContent className="p-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-16 h-16 bg-divider rounded-lg flex items-center justify-center">
                          <Package className="h-6 w-6 text-text-secondary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-medium text-text-primary">{donation.title}</h3>
                          <p className="text-sm text-text-secondary mb-2">{donation.description}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2 text-xs text-text-secondary">
                              <MapPin className="h-3 w-3" />
                              <span>{donation.location}</span>
                            </div>
                            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(donation.status)}`}>
                              {getStatusText(donation.status)}
                            </span>
                          </div>
                          <p className="text-xs text-text-secondary mt-1">{donation.time}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
} 