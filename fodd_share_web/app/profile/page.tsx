"use client"

import { useState } from "react"
import Link from "next/link"
import { 
  User, 
  Settings, 
  Award, 
  Heart, 
  Package, 
  Star, 
  MapPin, 
  Mail, 
  Phone,
  Edit,
  Camera,
  LogOut,
  Shield,
  Bell,
  Globe
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Navigation } from "@/components/layout/navigation"

// Mock user data
const user = {
  name: "John Doe",
  email: "john.doe@example.com",
  phone: "+1 (555) 123-4567",
  address: "123 Main St, Downtown, City, State 12345",
  avatar: "/api/placeholder/120/120",
  rating: 4.8,
  memberSince: "March 2024",
  totalDonations: 24,
  totalClaims: 18,
  totalFoodSaved: "156 lbs",
  achievements: [
    { id: 1, name: "First Donation", description: "Made your first food donation", icon: Package, earned: true },
    { id: 2, name: "Community Helper", description: "Donated 10+ items", icon: Heart, earned: true },
    { id: 3, name: "Top Rated", description: "Achieved 4.5+ star rating", icon: Star, earned: true },
    { id: 4, name: "Food Hero", description: "Saved 100+ lbs of food", icon: Award, earned: false },
  ]
}

const stats = [
  { label: "Donations Made", value: user.totalDonations, icon: Package },
  { label: "Claims Received", value: user.totalClaims, icon: Heart },
  { label: "Food Saved", value: user.totalFoodSaved, icon: Award },
  { label: "Rating", value: `${user.rating}/5`, icon: Star },
]

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Profile</h1>
          <p className="text-text-secondary">Manage your account and view your achievements</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  {/* Avatar */}
                  <div className="relative inline-block">
                    <div className="w-24 h-24 bg-divider rounded-full flex items-center justify-center mx-auto">
                      <User className="h-12 w-12 text-text-secondary" />
                    </div>
                    <button className="absolute bottom-0 right-0 bg-primary text-on-primary rounded-full p-2">
                      <Camera className="h-4 w-4" />
                    </button>
                  </div>

                  {/* User Info */}
                  <div>
                    <h2 className="text-xl font-semibold text-text-primary">{user.name}</h2>
                    <p className="text-text-secondary">Member since {user.memberSince}</p>
                    <div className="flex items-center justify-center space-x-1 mt-2">
                      <Star className="h-4 w-4 text-warning fill-current" />
                      <span className="text-sm text-text-secondary">{user.rating}</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                    {stats.map((stat, index) => (
                      <div key={index} className="text-center">
                        <div className="flex items-center justify-center space-x-1 mb-1">
                          <stat.icon className="h-4 w-4 text-primary" />
                          <span className="text-lg font-semibold text-text-primary">{stat.value}</span>
                        </div>
                        <p className="text-xs text-text-secondary">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="space-y-2 pt-4 border-t border-border">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => setIsEditing(!isEditing)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Profile
                    </Button>
                    <Link href="/settings">
                      <Button variant="outline" className="w-full justify-start">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </Button>
                    </Link>
                    <Button variant="outline" className="w-full justify-start text-error hover:text-error">
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Your basic profile information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text-primary">Full Name</label>
                    <div className="flex items-center space-x-2 p-3 bg-surface rounded-lg">
                      <User className="h-4 w-4 text-text-secondary" />
                      <span className="text-text-primary">{user.name}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text-primary">Email</label>
                    <div className="flex items-center space-x-2 p-3 bg-surface rounded-lg">
                      <Mail className="h-4 w-4 text-text-secondary" />
                      <span className="text-text-primary">{user.email}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text-primary">Phone</label>
                    <div className="flex items-center space-x-2 p-3 bg-surface rounded-lg">
                      <Phone className="h-4 w-4 text-text-secondary" />
                      <span className="text-text-primary">{user.phone}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-text-primary">Address</label>
                    <div className="flex items-center space-x-2 p-3 bg-surface rounded-lg">
                      <MapPin className="h-4 w-4 text-text-secondary" />
                      <span className="text-text-primary">{user.address}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card>
              <CardHeader>
                <CardTitle>Achievements</CardTitle>
                <CardDescription>Your milestones and accomplishments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {user.achievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className={`flex items-center space-x-3 p-4 rounded-lg border ${
                        achievement.earned 
                          ? "bg-surface border-border" 
                          : "bg-divider border-border opacity-50"
                      }`}
                    >
                      <div className={`p-2 rounded-lg ${
                        achievement.earned ? "bg-primary/10" : "bg-divider"
                      }`}>
                        <achievement.icon className={`h-5 w-5 ${
                          achievement.earned ? "text-primary" : "text-text-secondary"
                        }`} />
                      </div>
                      <div>
                        <h3 className={`font-medium ${
                          achievement.earned ? "text-text-primary" : "text-text-secondary"
                        }`}>
                          {achievement.name}
                        </h3>
                        <p className="text-sm text-text-secondary">{achievement.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common tasks and settings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Link href="/settings/privacy">
                    <Button variant="outline" className="w-full justify-start">
                      <Shield className="mr-2 h-4 w-4" />
                      Privacy Settings
                    </Button>
                  </Link>
                  <Link href="/settings/notifications">
                    <Button variant="outline" className="w-full justify-start">
                      <Bell className="mr-2 h-4 w-4" />
                      Notifications
                    </Button>
                  </Link>
                  <Link href="/settings/language">
                    <Button variant="outline" className="w-full justify-start">
                      <Globe className="mr-2 h-4 w-4" />
                      Language & Region
                    </Button>
                  </Link>
                  <Link href="/settings/security">
                    <Button variant="outline" className="w-full justify-start">
                      <Shield className="mr-2 h-4 w-4" />
                      Security
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
} 