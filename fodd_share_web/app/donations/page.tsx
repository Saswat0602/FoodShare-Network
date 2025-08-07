"use client"

import { useState } from "react"
import Link from "next/link"
import { 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Package,
  Heart,
  Star
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/layout/navigation"

// Mock data
const donations = [
  {
    id: 1,
    title: "Fresh Vegetables",
    description: "Organic carrots, tomatoes, lettuce, and cucumbers. All fresh from local farm.",
    category: "vegetables",
    quantity: "5 lbs",
    location: "Downtown Market",
    distance: "0.5 miles",
    time: "2 hours ago",
    donor: {
      name: "Sarah Johnson",
      rating: 4.8,
      avatar: "/api/placeholder/40/40"
    },
    image: "/api/placeholder/120/120",
    status: "available"
  },
  {
    id: 2,
    title: "Bread & Pastries",
    description: "Freshly baked bread, croissants, and muffins from local bakery.",
    category: "bread",
    quantity: "12 pieces",
    location: "Central Bakery",
    distance: "1.2 miles",
    time: "4 hours ago",
    donor: {
      name: "Mike Chen",
      rating: 4.9,
      avatar: "/api/placeholder/40/40"
    },
    image: "/api/placeholder/120/120",
    status: "claimed"
  },
  {
    id: 3,
    title: "Canned Goods",
    description: "Various canned vegetables, fruits, and beans. All unopened and within expiry.",
    category: "canned",
    quantity: "8 cans",
    location: "Community Center",
    distance: "0.8 miles",
    time: "6 hours ago",
    donor: {
      name: "Emma Davis",
      rating: 4.7,
      avatar: "/api/placeholder/40/40"
    },
    image: "/api/placeholder/120/120",
    status: "available"
  },
  {
    id: 4,
    title: "Dairy Products",
    description: "Milk, cheese, and yogurt. All refrigerated and fresh.",
    category: "dairy",
    quantity: "3 items",
    location: "Grocery Store",
    distance: "1.5 miles",
    time: "1 hour ago",
    donor: {
      name: "John Smith",
      rating: 4.6,
      avatar: "/api/placeholder/40/40"
    },
    image: "/api/placeholder/120/120",
    status: "available"
  }
]

const categories = [
  { id: "all", name: "All Categories", icon: Package },
  { id: "vegetables", name: "Vegetables", icon: Package },
  { id: "fruits", name: "Fruits", icon: Package },
  { id: "bread", name: "Bread & Pastries", icon: Package },
  { id: "dairy", name: "Dairy", icon: Package },
  { id: "canned", name: "Canned Goods", icon: Package },
  { id: "frozen", name: "Frozen Foods", icon: Package },
  { id: "pantry", name: "Pantry Items", icon: Package },
]

export default function DonationsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [showFilters, setShowFilters] = useState(false)

  const filteredDonations = donations.filter(donation => {
    const matchesSearch = donation.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         donation.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || donation.category === selectedCategory
    return matchesSearch && matchesCategory
  })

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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">Donations</h1>
            <p className="text-text-secondary">Find and claim food items from your community</p>
          </div>
          <Link href="/donations/create">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create Donation
            </Button>
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
              <Input
                placeholder="Search donations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Category Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category.id
                    ? "bg-primary text-on-primary"
                    : "bg-surface text-text-secondary hover:text-text-primary"
                }`}
              >
                <category.icon className="h-4 w-4" />
                <span>{category.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-text-secondary">
            Showing {filteredDonations.length} of {donations.length} donations
          </p>
        </div>

        {/* Donations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDonations.map((donation) => (
            <Link key={donation.id} href={`/donations/${donation.id}`}>
              <Card className="card-hover h-full">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Image and Status */}
                    <div className="relative">
                      <div className="w-full h-48 bg-divider rounded-lg flex items-center justify-center">
                        <Package className="h-12 w-12 text-text-secondary" />
                      </div>
                      <span className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-full ${getStatusColor(donation.status)}`}>
                        {getStatusText(donation.status)}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-semibold text-text-primary text-lg">{donation.title}</h3>
                        <p className="text-sm text-text-secondary line-clamp-2">{donation.description}</p>
                      </div>

                      {/* Quantity and Category */}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-text-secondary">Quantity: {donation.quantity}</span>
                        <span className="text-text-secondary capitalize">{donation.category}</span>
                      </div>

                      {/* Location and Distance */}
                      <div className="flex items-center space-x-2 text-sm text-text-secondary">
                        <MapPin className="h-4 w-4" />
                        <span>{donation.location}</span>
                        <span>•</span>
                        <span>{donation.distance}</span>
                      </div>

                      {/* Time */}
                      <div className="flex items-center space-x-2 text-sm text-text-secondary">
                        <Clock className="h-4 w-4" />
                        <span>{donation.time}</span>
                      </div>

                      {/* Donor Info */}
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-divider rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-text-secondary">
                              {donation.donor.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-text-primary">{donation.donor.name}</p>
                            <div className="flex items-center space-x-1">
                              <Star className="h-3 w-3 text-warning fill-current" />
                              <span className="text-xs text-text-secondary">{donation.donor.rating}</span>
                            </div>
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <Heart className="mr-1 h-3 w-3" />
                          Claim
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Empty State */}
        {filteredDonations.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Package className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No donations found</h3>
              <p className="text-text-secondary mb-4">
                Try adjusting your search or filters to find more donations.
              </p>
              <Button onClick={() => {
                setSearchQuery("")
                setSelectedCategory("all")
              }}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
} 