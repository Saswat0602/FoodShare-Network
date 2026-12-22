"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSelector } from 'react-redux'
import { RootState } from '@/redux/store'
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Search, Package } from 'lucide-react'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { GlobalSearch } from '@/components/search/GlobalSearch'

const DashboardPage = () => {
  const router = useRouter()
  const { user } = useSelector((state: RootState) => state.auth)
  const [donations, setDonations] = useState<any[]>([])
  const [claims, setClaims] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [donationsRes, claimsRes] = await Promise.all([
          fetch('/api/donations'),
          fetch('/api/claims')
        ])
        const donationsData = await donationsRes.json()
        const claimsData = await claimsRes.json()
        setDonations(donationsData.donations || [])
        setClaims(claimsData.claims || [])
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const myDonations = donations.filter(d => d.donorId === user?.id)
  const myClaims = claims.filter(c => c.claimantId === user?.id)
  const availableDonations = donations.filter(d => d.status === 'AVAILABLE')
  const totalFoodSaved = myDonations.reduce((acc, d) => acc + (d.quantity || 0), 0)

  return (
    <ProtectedRoute>
      {/* Full Gradient Background */}
      <div className="min-h-screen bg-linear-to-br from-primary/10 via-background to-success/10 relative overflow-hidden">
        {/* Animated Gradient Overlay */}
        <div className="absolute inset-0 bg-linear-to-tr from-primary/5 via-transparent to-success/5 animate-pulse opacity-50" />

        <div className="relative z-10 space-y-8 px-4 sm:px-6 lg:px-8 py-8">
          {/* Modern Hero Header */}
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary via-primary-light to-success p-12 md:p-16 shadow-2xl">
            <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-48 -mt-48" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -ml-32 -mb-32" />

            <div className="relative text-center space-y-4">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white drop-shadow-lg">
                Welcome back, <span className="text-white/90">{user?.fullName || user?.profile?.displayName || 'Friend'}</span>!
              </h1>
              <p className="text-lg sm:text-xl text-white/90 max-w-2xl mx-auto">
                Your food sharing dashboard - make a difference in your community today.
              </p>
            </div>
          </div>

          {/* Prominent Search Section */}
          <div className="max-w-5xl mx-auto">
            <div className="bg-white dark:bg-card rounded-3xl p-8 md:p-12 shadow-2xl border-2 border-primary/30 backdrop-blur-sm">
              <div className="text-center mb-8">
                <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-3 flex items-center justify-center gap-3">
                  <Search className="h-8 w-8 text-primary" />
                  Find What You Need
                </h2>
                <p className="text-lg text-muted-foreground">
                  Search donations, users, claims, and more across the platform
                </p>
              </div>
              <div className="max-w-3xl mx-auto">
                <GlobalSearch
                  placeholder="Search donations, users, claims..."
                  className="w-full text-lg"
                />
                <div className="flex flex-wrap justify-center gap-3 mt-6">
                  <Button
                    variant="ghost"
                    size="lg"
                    onClick={() => router.push('/donations')}
                    className="hover:bg-primary/10 text-base font-medium"
                  >
                    Browse All Donations
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions - Modern Cards */}
          <div className="max-w-5xl mx-auto grid sm:grid-cols-2 gap-6">
            <div
              onClick={() => router.push('/donations/create')}
              className="group relative overflow-hidden rounded-3xl bg-linear-to-br from-primary to-primary-dark p-8 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            >
              <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
              <div className="relative flex items-center gap-6">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <Plus className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">Donate Food</h3>
                  <p className="text-white/80">Share surplus food with your community</p>
                </div>
              </div>
            </div>

            <div
              onClick={() => router.push('/search')}
              className="group relative overflow-hidden rounded-3xl bg-linear-to-br from-success to-primary p-8 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-2xl"
            >
              <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
              <div className="relative flex items-center gap-6">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                  <Search className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-2">Find Food</h3>
                  <p className="text-white/80">Discover available donations near you</p>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Section - Modern Grid */}
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-foreground mb-6 text-center">Your Impact</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-500/20 to-blue-600/10 dark:from-blue-500/30 dark:to-blue-600/20 p-8 border border-blue-500/30 backdrop-blur-sm">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl" />
                <div className="relative">
                  <div className="text-5xl font-bold text-blue-600 dark:text-blue-400 mb-2">{myDonations.length}</div>
                  <div className="text-lg text-muted-foreground font-medium">My Donations</div>
                  <div className="mt-2 text-sm text-success flex items-center gap-1">
                    <span className="text-2xl">↑</span> {myDonations.filter(d => d.status === 'AVAILABLE').length} active
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-green-500/20 to-green-600/10 dark:from-green-500/30 dark:to-green-600/20 p-8 border border-green-500/30 backdrop-blur-sm">
                <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/20 rounded-full blur-2xl" />
                <div className="relative">
                  <div className="text-5xl font-bold text-green-600 dark:text-green-400 mb-2">{availableDonations.length}</div>
                  <div className="text-lg text-muted-foreground font-medium">Available Now</div>
                  <div className="mt-2 text-sm text-success flex items-center gap-1">
                    <span className="text-2xl">✓</span> Ready to claim
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-orange-500/20 to-orange-600/10 dark:from-orange-500/30 dark:to-orange-600/20 p-8 border border-orange-500/30 backdrop-blur-sm">
                <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full blur-2xl" />
                <div className="relative">
                  <div className="text-5xl font-bold text-orange-600 dark:text-orange-400 mb-2">{totalFoodSaved} kg</div>
                  <div className="text-lg text-muted-foreground font-medium">Food Saved</div>
                  <div className="mt-2 text-sm text-success flex items-center gap-1">
                    <span className="text-2xl">♻</span> Impact made
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Access Cards */}
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl font-bold text-foreground mb-6">Quick Access</h2>
            <div className="grid md:grid-cols-2 gap-8">
              <Card
                className="relative overflow-hidden bg-linear-to-br from-card to-primary/5 p-8 cursor-pointer group hover:shadow-2xl transition-all duration-300 border-2 border-primary/20"
                onClick={() => router.push('/donations/create')}
              >
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
                <div className="relative flex items-center gap-6">
                  <div className="w-20 h-20 bg-linear-to-br from-primary to-primary-light rounded-3xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Plus className="h-10 w-10 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-semibold mb-2 group-hover:text-primary transition-colors">Donate Food</h3>
                    <p className="text-muted-foreground">Share surplus food with your community and help reduce waste</p>
                  </div>
                </div>
              </Card>

              <Card
                className="relative overflow-hidden bg-linear-to-br from-card to-success/5 p-8 cursor-pointer group hover:shadow-2xl transition-all duration-300 border-2 border-success/20"
                onClick={() => router.push('/donations')}
              >
                <div className="absolute top-0 right-0 w-48 h-48 bg-success/10 rounded-full blur-3xl group-hover:bg-success/20 transition-all" />
                <div className="relative flex items-center gap-6">
                  <div className="w-20 h-20 bg-linear-to-br from-success to-primary-light rounded-3xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                    <Package className="h-10 w-10 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-semibold mb-2 group-hover:text-success transition-colors">My Donations</h3>
                    <p className="text-muted-foreground">Manage your shared food items and track their status</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="max-w-7xl mx-auto">
            <Card className="bg-card/50 backdrop-blur-sm border-2 border-primary/10">
              <CardContent className="p-8">
                <h2 className="text-3xl font-bold mb-6">Recent Activity</h2>
                {loading ? (
                  <div className="text-center py-12">
                    <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
                    <p className="mt-4 text-muted-foreground">Loading your activity...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {donations.slice(0, 5).map((donation) => (
                      <div key={donation.id} className="flex items-center gap-4 p-4 rounded-2xl bg-background/50 hover:bg-background transition-colors">
                        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                          <Package className="h-6 w-6 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{donation.title}</h4>
                          <p className="text-sm text-muted-foreground">{donation.description}</p>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(donation.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  )
}

export default DashboardPage