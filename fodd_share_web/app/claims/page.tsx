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
  Star,
  CheckCircle,
  XCircle,
  AlertCircle
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Navigation } from "@/components/layout/navigation"

// Mock data
const claims = [
  {
    id: 1,
    donationTitle: "Fresh Vegetables",
    description: "Organic carrots, tomatoes, lettuce, and cucumbers",
    status: "pending",
    requestedAt: "2 hours ago",
    pickupTime: "Today, 3:00 PM",
    location: "Downtown Market",
    donor: {
      name: "Sarah Johnson",
      rating: 4.8,
      avatar: "/api/placeholder/40/40"
    },
    image: "/api/placeholder/120/120"
  },
  {
    id: 2,
    donationTitle: "Bread & Pastries",
    description: "Freshly baked bread, croissants, and muffins",
    status: "approved",
    requestedAt: "4 hours ago",
    pickupTime: "Tomorrow, 10:00 AM",
    location: "Central Bakery",
    donor: {
      name: "Mike Chen",
      rating: 4.9,
      avatar: "/api/placeholder/40/40"
    },
    image: "/api/placeholder/120/120"
  },
  {
    id: 3,
    donationTitle: "Canned Goods",
    description: "Various canned vegetables, fruits, and beans",
    status: "completed",
    requestedAt: "1 day ago",
    pickupTime: "Yesterday, 2:00 PM",
    location: "Community Center",
    donor: {
      name: "Emma Davis",
      rating: 4.7,
      avatar: "/api/placeholder/40/40"
    },
    image: "/api/placeholder/120/120"
  },
  {
    id: 4,
    donationTitle: "Dairy Products",
    description: "Milk, cheese, and yogurt",
    status: "rejected",
    requestedAt: "3 hours ago",
    pickupTime: "Today, 5:00 PM",
    location: "Grocery Store",
    donor: {
      name: "John Smith",
      rating: 4.6,
      avatar: "/api/placeholder/40/40"
    },
    image: "/api/placeholder/120/120"
  }
]

const statusFilters = [
  { id: "all", name: "All Claims", icon: Package },
  { id: "pending", name: "Pending", icon: Clock },
  { id: "approved", name: "Approved", icon: CheckCircle },
  { id: "completed", name: "Completed", icon: CheckCircle },
  { id: "rejected", name: "Rejected", icon: XCircle },
]

export default function ClaimsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedStatus, setSelectedStatus] = useState("all")

  const filteredClaims = claims.filter(claim => {
    const matchesSearch = claim.donationTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         claim.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = selectedStatus === "all" || claim.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "badge-warning"
      case "approved": return "badge-info"
      case "completed": return "badge-success"
      case "rejected": return "badge-error"
      default: return "badge-error"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending": return "Pending"
      case "approved": return "Approved"
      case "completed": return "Completed"
      case "rejected": return "Rejected"
      default: return "Unknown"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending": return Clock
      case "approved": return CheckCircle
      case "completed": return CheckCircle
      case "rejected": return XCircle
      default: return AlertCircle
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">My Claims</h1>
            <p className="text-text-secondary">Track your food requests and pickups</p>
          </div>
          <Link href="/claims/create">
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Find Food
            </Button>
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
              <Input
                placeholder="Search claims..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="mr-2 h-4 w-4" />
              Filters
            </Button>
          </div>

          {/* Status Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {statusFilters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setSelectedStatus(filter.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedStatus === filter.id
                    ? "bg-primary text-on-primary"
                    : "bg-surface text-text-secondary hover:text-text-primary"
                }`}
              >
                <filter.icon className="h-4 w-4" />
                <span>{filter.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <p className="text-text-secondary">
            Showing {filteredClaims.length} of {claims.length} claims
          </p>
        </div>

        {/* Claims List */}
        <div className="space-y-6">
          {filteredClaims.map((claim) => (
            <Link key={claim.id} href={`/claims/${claim.id}`}>
              <Card className="card-hover">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Image */}
                    <div className="w-20 h-20 bg-divider rounded-lg flex items-center justify-center flex-shrink-0">
                      <Package className="h-8 w-8 text-text-secondary" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-text-primary text-lg">{claim.donationTitle}</h3>
                          <p className="text-sm text-text-secondary">{claim.description}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(claim.status)}`}>
                            {getStatusText(claim.status)}
                          </span>
                          {getStatusIcon(claim.status) && (() => {
                            const StatusIcon = getStatusIcon(claim.status);
                            return StatusIcon ? <StatusIcon className="h-4 w-4 text-text-secondary" /> : null;
                          })()}
                        </div>
                      </div>

                      {/* Details */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center space-x-2 text-text-secondary">
                          <Clock className="h-4 w-4" />
                          <span>Requested {claim.requestedAt}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-text-secondary">
                          <MapPin className="h-4 w-4" />
                          <span>{claim.location}</span>
                        </div>
                        <div className="flex items-center space-x-2 text-text-secondary">
                          <Clock className="h-4 w-4" />
                          <span>Pickup: {claim.pickupTime}</span>
                        </div>
                      </div>

                      {/* Donor Info */}
                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <div className="flex items-center space-x-2">
                          <div className="w-8 h-8 bg-divider rounded-full flex items-center justify-center">
                            <span className="text-xs font-medium text-text-secondary">
                              {claim.donor.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-text-primary">{claim.donor.name}</p>
                            <div className="flex items-center space-x-1">
                              <Star className="h-3 w-3 text-warning fill-current" />
                              <span className="text-xs text-text-secondary">{claim.donor.rating}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          {claim.status === "pending" && (
                            <>
                              <Button size="sm" variant="outline">
                                Cancel
                              </Button>
                              <Button size="sm">
                                Contact Donor
                              </Button>
                            </>
                          )}
                          {claim.status === "approved" && (
                            <Button size="sm">
                              View Details
                            </Button>
                          )}
                          {claim.status === "completed" && (
                            <Button size="sm" variant="outline">
                              Rate Donor
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Empty State */}
        {filteredClaims.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Heart className="h-12 w-12 text-text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">No claims found</h3>
              <p className="text-text-secondary mb-4">
                {searchQuery || selectedStatus !== "all" 
                  ? "Try adjusting your search or filters to find more claims."
                  : "You haven't made any claims yet. Start by finding food in your community."
                }
              </p>
              {searchQuery || selectedStatus !== "all" ? (
                <Button onClick={() => {
                  setSearchQuery("")
                  setSelectedStatus("all")
                }}>
                  Clear Filters
                </Button>
              ) : (
                <Link href="/claims/create">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Find Food
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
} 