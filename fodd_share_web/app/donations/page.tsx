"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Clock, 
  Package,
  Heart,
  Star,
  Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/layout/navigation"
import { useDonationsWeb } from "@/hooks/useDonationsWeb"
import { useSelector } from "react-redux"
import { RootState } from "@/redux/store"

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
  const { user } = useSelector((state: RootState) => state.auth)
  const { donations, loading, error, fetchDonations, searchDonations } = useDonationsWeb()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [showFilters, setShowFilters] = useState(false)
  const [filteredDonations, setFilteredDonations] = useState<any[]>([])

  // Fetch donations on component mount
  useEffect(() => {
    fetchDonations()
  }, [fetchDonations])

  // Filter donations based on search and category
  useEffect(() => {
    if (!donations) return

    let filtered = donations.filter(donation => {
      const matchesSearch = searchQuery === "" || 
        donation.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        donation.description?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategory === "all" || donation.category === selectedCategory
      return matchesSearch && matchesCategory
    })

    setFilteredDonations(filtered)
  }, [donations, searchQuery, selectedCategory])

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

  const formatDistance = (distance?: number) => {
    if (!distance) return "Unknown"
    if (distance < 1) return `${Math.round(distance * 1000)}m`
    return `${distance.toFixed(1)} miles`
  }

  const formatTime = (dateString?: string) => {
    if (!dateString) return "Unknown"
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffInHours < 1) return "Just now"
    if (diffInHours < 24) return `${diffInHours} hours ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} days ago`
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

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-lg">
            <p className="text-sm text-error">{error}</p>
          </div>
        )}

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-text-secondary">
            {loading ? "Loading donations..." : `Showing ${filteredDonations.length} donations`}
          </p>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        )}

        {/* Donations Grid */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDonations.map((donation) => (
              <Link key={donation.id} href={`/donations/${donation.id}`}>
                <Card className="card-hover h-full">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Image and Status */}
                      <div className="relative">
                        <div className="w-full h-48 bg-divider rounded-lg flex items-center justify-center">
                          {donation.images && donation.images.length > 0 ? (
                            <img 
                              src={donation.images[0]} 
                              alt={donation.title}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <Package className="h-12 w-12 text-text-secondary" />
                          )}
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
                          <span className="text-text-secondary">
                            Quantity: {donation.quantity} {donation.unit}
                          </span>
                          <span className="text-text-secondary capitalize">{donation.category}</span>
                        </div>

                        {/* Location and Distance */}
                        <div className="flex items-center space-x-2 text-sm text-text-secondary">
                          <MapPin className="h-4 w-4" />
                          <span>{donation.pickupLocation}</span>
                          {donation.distance && (
                            <>
                              <span>•</span>
                              <span>{formatDistance(donation.distance)}</span>
                            </>
                          )}
                        </div>

                        {/* Time */}
                        <div className="flex items-center space-x-2 text-sm text-text-secondary">
                          <Clock className="h-4 w-4" />
                          <span>{formatTime(donation.createdAt)}</span>
                        </div>

                        {/* Donor Info */}
                        <div className="flex items-center justify-between pt-2 border-t border-border">
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-divider rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-text-secondary">
                                {donation.donor?.name?.split(' ').map((n: string) => n[0]).join('') || 'U'}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-text-primary">
                                {donation.donor?.name || 'Anonymous'}
                              </p>
                              {donation.donor?.rating && (
                                <div className="flex items-center space-x-1">
                                  <Star className="h-3 w-3 text-warning fill-current" />
                                  <span className="text-xs text-text-secondary">
                                    {donation.donor.rating.toFixed(1)}
                                  </span>
                                </div>
                              )}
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
        )}

        {/* Empty State */}
        {!loading && filteredDonations.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Package className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No donations found</h3>
              <p className="text-text-secondary mb-4">
                {searchQuery || selectedCategory !== "all" 
                  ? "Try adjusting your search or filters to find more donations."
                  : "No donations available in your area right now."
                }
              </p>
              {(searchQuery || selectedCategory !== "all") && (
                <Button onClick={() => {
                  setSearchQuery("")
                  setSelectedCategory("all")
                }}>
                  Clear Filters
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
} 