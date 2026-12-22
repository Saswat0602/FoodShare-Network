"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { GlobalSearch } from "@/components/search/GlobalSearch"
import Link from "next/link"
import { Search, Users, Heart, Shield } from "lucide-react"

export default function HomePage() {

  return (
    <div className="min-h-screen bg-linear-to-br from-primary/10 via-background to-success/10 relative overflow-hidden">
      {/* Animated Gradient Overlay */}
      <div className="absolute inset-0 bg-linear-to-tr from-primary/5 via-transparent to-success/5 animate-pulse opacity-50" />

      <div className="relative z-10">
        {/* Hero Section - Full Gradient */}
        <section className="relative overflow-hidden bg-linear-to-br from-primary via-primary-light to-success py-24 md:py-32">
          <div className="absolute inset-0 bg-linear-to-t from-black/20 to-transparent" />
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -mr-48 -mt-48 animate-pulse" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -ml-32 -mb-32 animate-pulse" />

          {/* Content */}
          <div className="relative container mx-auto px-4">
            <div className="text-center mb-12 space-y-8">
              <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 drop-shadow-2xl animate-fade-in">
                Share Food, <span className="text-white/90">Save Lives</span>
              </h1>
              <p className="text-2xl md:text-3xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed drop-shadow-lg">
                Connect with your community to share surplus food and reduce waste.
                Every donation makes a difference.
              </p>
              <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                <Link href="/donations/create">
                  <Button
                    size="lg"
                    className="bg-white text-primary hover:bg-white/90 transition-all duration-300 text-xl px-12 py-8 shadow-2xl hover:shadow-3xl hover:scale-105 font-semibold"
                  >
                    Donate Food
                  </Button>
                </Link>
                <Link href="/donations">
                  <Button
                    size="lg"
                    variant="outline"
                    className="text-xl px-12 py-8 border-3 border-white text-white hover:bg-white hover:text-primary transition-all duration-300 shadow-2xl hover:scale-105 font-semibold"
                  >
                    Find Food
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Prominent Search Section */}
        <section className="container mx-auto px-4 -mt-16 mb-20 relative z-20">
          <div className="bg-white dark:bg-card rounded-3xl p-10 md:p-16 shadow-2xl border-4 border-primary/30 backdrop-blur-sm max-w-5xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-4xl md:text-5xl font-bold text-text-primary mb-4 flex items-center justify-center gap-4">
                <Search className="h-10 w-10 text-primary" />
                Find What You Need
              </h2>
              <p className="text-xl text-text-secondary">
                Search donations, users, claims, and more across the entire platform
              </p>
            </div>
            <div className="max-w-3xl mx-auto">
              <GlobalSearch
                placeholder="Search donations, users, claims, and more..."
                className="w-full text-lg"
              />
            </div>
          </div>
        </section>

        {/* Stats Section - Modern Cards */}
        <section className="container mx-auto px-4 mb-20">
          <h2 className="text-4xl font-bold text-center mb-12 text-foreground">Our Impact</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-blue-500/20 to-blue-600/10 dark:from-blue-500/30 dark:to-blue-600/20 p-8 border-2 border-blue-500/30 backdrop-blur-sm hover:scale-105 transition-all duration-300 cursor-pointer group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl group-hover:bg-blue-500/30 transition-all" />
              <div className="relative text-center">
                <div className="text-6xl font-bold text-blue-600 dark:text-blue-400 mb-3">
                  1,234
                </div>
                <div className="text-lg text-muted-foreground font-semibold">
                  Active Users
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-green-500/20 to-green-600/10 dark:from-green-500/30 dark:to-green-600/20 p-8 border-2 border-green-500/30 backdrop-blur-sm hover:scale-105 transition-all duration-300 cursor-pointer group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-500/20 rounded-full blur-2xl group-hover:bg-green-500/30 transition-all" />
              <div className="relative text-center">
                <div className="text-6xl font-bold text-green-600 dark:text-green-400 mb-3">
                  5,678
                </div>
                <div className="text-lg text-muted-foreground font-semibold">
                  Items Shared
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-purple-500/20 to-purple-600/10 dark:from-purple-500/30 dark:to-purple-600/20 p-8 border-2 border-purple-500/30 backdrop-blur-sm hover:scale-105 transition-all duration-300 cursor-pointer group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl group-hover:bg-purple-500/30 transition-all" />
              <div className="relative text-center">
                <div className="text-6xl font-bold text-purple-600 dark:text-purple-400 mb-3">
                  890
                </div>
                <div className="text-lg text-muted-foreground font-semibold">
                  Communities
                </div>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-orange-500/20 to-orange-600/10 dark:from-orange-500/30 dark:to-orange-600/20 p-8 border-2 border-orange-500/30 backdrop-blur-sm hover:scale-105 transition-all duration-300 cursor-pointer group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/20 rounded-full blur-2xl group-hover:bg-orange-500/30 transition-all" />
              <div className="relative text-center">
                <div className="text-6xl font-bold text-orange-600 dark:text-orange-400 mb-3">
                  12.5k
                </div>
                <div className="text-lg text-muted-foreground font-semibold">
                  Lbs Saved
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section - Modern Design */}
        <section className="container mx-auto px-4 mb-20">
          <h2 className="text-4xl font-bold text-center mb-12 text-foreground">Why Choose FoodShare?</h2>
          <div className="grid md:grid-cols-3 gap-10 max-w-7xl mx-auto">
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-card to-primary/10 p-10 border-2 border-primary/20 hover:border-primary/40 transition-all duration-300 group hover:scale-105">
              <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all" />
              <div className="relative text-center">
                <div className="w-24 h-24 bg-linear-to-br from-primary to-primary-light rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl group-hover:scale-110 transition-transform">
                  <Users className="h-12 w-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Community First</h3>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Connect with neighbors and build stronger communities through food sharing.
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-card to-success/10 p-10 border-2 border-success/20 hover:border-success/40 transition-all duration-300 group hover:scale-105">
              <div className="absolute top-0 right-0 w-40 h-40 bg-success/10 rounded-full blur-3xl group-hover:bg-success/20 transition-all" />
              <div className="relative text-center">
                <div className="w-24 h-24 bg-linear-to-br from-success to-primary-light rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl group-hover:scale-110 transition-transform">
                  <Heart className="h-12 w-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Reduce Waste</h3>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Help prevent food waste by sharing surplus items with those who need them.
                </p>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-card to-info/10 p-10 border-2 border-info/20 hover:border-info/40 transition-all duration-300 group hover:scale-105">
              <div className="absolute top-0 right-0 w-40 h-40 bg-info/10 rounded-full blur-3xl group-hover:bg-info/20 transition-all" />
              <div className="relative text-center">
                <div className="w-24 h-24 bg-linear-to-br from-info to-primary rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl group-hover:scale-110 transition-transform">
                  <Shield className="h-12 w-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Safe & Secure</h3>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Verified users and safety guidelines ensure secure food sharing experiences.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section - Full Gradient */}
        <section className="container mx-auto px-4 mb-20">
          <div className="relative overflow-hidden bg-linear-to-br from-primary via-primary-light to-success rounded-3xl p-16 md:p-24 text-center shadow-2xl max-w-5xl mx-auto">
            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-48 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full -ml-32 -mb-32 blur-3xl" />

            <div className="relative z-10">
              <h2 className="text-5xl md:text-6xl font-bold mb-8 text-white drop-shadow-lg">
                Ready to Make a Difference?
              </h2>
              <p className="text-2xl mb-12 text-white/90 max-w-3xl mx-auto leading-relaxed">
                Join thousands of users already sharing food in their communities.
              </p>
              <Link href="/auth/signup">
                <Button
                  size="lg"
                  className="bg-white text-primary hover:bg-white/90 text-xl px-12 py-8 shadow-2xl hover:scale-105 transition-all duration-300 font-semibold"
                >
                  Get Started Today →
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
