"use client"

import { useState } from "react"
import Link from "next/link"
import { 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Package,
  Heart,
  Star,
  SlidersHorizontal,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/layout/navigation"

// Mock search results
const searchResults = [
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

const distanceFilters = [
  { id: "all", name: "Any Distance" },
  { id: "1", name: "Within 1 mile" },
  { id: "3", name: "Within 3 miles" },
  { id: "5", name: "Within 5 miles" },
  { id: "10", name: "Within 10 miles" },
]

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedDistance, setSelectedDistance] = useState("all")
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState("recent")

  const filteredResults = searchResults.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory
    const matchesDistance = selectedDistance === "all" || 
                           parseFloat(item.distance) <= parseFloat(selectedDistance)
    return matchesSearch && matchesCategory && matchesDistance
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

  const clearFilters = () => {
    setSearchQuery("")
    setSelectedCategory("all")
    setSelectedDistance("all")
    setSortBy("recent")
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-text-primary mb-2">Search Food</h1>
          <p className="text-text-secondary">Find available food items in your area</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-2xl mx-auto">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-text-secondary" />
            <Input
              placeholder="Search for food items, categories, or locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 pr-20 h-12 text-lg"
            />
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
              <Button size="sm">
                Search
              </Button>
            </div>
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <Card className="mb-8">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Filters</CardTitle>
                <Button variant="outline" size="sm" onClick={clearFilters}>
                  <X className="mr-2 h-4 w-4" />
                  Clear All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Category Filters */}
              <div>
                <h3 className="text-sm font-medium text-text-primary mb-3">Categories</h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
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

              {/* Distance Filters */}
              <div>
                <h3 className="text-sm font-medium text-text-primary mb-3">Distance</h3>
                <div className="flex flex-wrap gap-2">
                  {distanceFilters.map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setSelectedDistance(filter.id)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        selectedDistance === filter.id
                          ? "bg-primary text-on-primary"
                          : "bg-surface text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {filter.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Options */}
              <div>
                <h3 className="text-sm font-medium text-text-primary mb-3">Sort By</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full h-10 rounded-md border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="recent">Most Recent</option>
                  <option value="distance">Nearest First</option>
                  <option value="rating">Highest Rated</option>
                  <option value="quantity">Largest Quantity</option>
                </select>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-text-secondary">
            Found {filteredResults.length} results
            {searchQuery && ` for "${searchQuery}"`}
          </p>
        </div>

        {/* Search Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResults.map((item) => (
            <Link key={item.id} href={`/donations/${item.id}`}>
              <Card className="card-hover h-full">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Image and Status */}
                    <div className="relative">
                      <div className="w-full h-48 bg-divider rounded-lg flex items-center justify-center">
                        <Package className="h-12 w-12 text-text-secondary" />
                      </div>
                      <span className={`absolute top-2 right-2 text-xs px-2 py-1 rounded-full ${getStatusColor(item.status)}`}>
                        {getStatusText(item.status)}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="space-y-3">
                      <div>
                        <h3 className="font-semibold text-text-primary text-lg">{item.title}</h3>
                        <p className="text-sm text-text-secondary line-clamp-2">{item.description}</p>
                      </div>

                      {/* Quantity and Category */}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-text-secondary">Quantity: {item.quantity}</span>
                        <span className="text-text-secondary capitalize">{item.category}</span>
                      </div>

                      {/* Location and Distance */}
                      <div className="flex items-center space-x-2 text-sm text-text-secondary">
                        <MapPin className="h-4 w-4" />
                        <span>{item.location}</span>
                        <span>•</span>
                        <span>{item.distance}</span>
                      </div>

                      {/* Time */}
                      <div className="flex items-center space-x-2 text-sm text-text-secondary">
                        <Clock className="h-4 w-4" />
                        <span>{item.time}</span>
                      </div>

                      {/* Donor Info */}
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-divider rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-text-secondary">
                              {item.donor.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-text-primary">{item.donor.name}</p>
                            <div className="flex items-center space-x-1">
                              <Star className="h-3 w-3 text-warning fill-current" />
                              <span className="text-xs text-text-secondary">{item.donor.rating}</span>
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
        {filteredResults.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Search className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No results found</h3>
              <p className="text-text-secondary mb-4">
                Try adjusting your search terms or filters to find more food items.
              </p>
              <Button onClick={clearFilters}>
                Clear Filters
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
} 