"use client"

import { useSelector } from "react-redux"
import { RootState } from "../redux/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function HomePage() {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h2 className="text-4xl font-bold text-text-primary mb-4">
            Welcome to FoodShare Network
          </h2>
          <p className="text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
            Connect with your community to share surplus food, reduce waste, and build meaningful relationships.
          </p>
          <div className="flex gap-4 justify-center">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard">
                  <Button size="lg">Go to Dashboard</Button>
                </Link>
                <Link href="/donations/create">
                  <Button variant="outline" size="lg">Share Food</Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/register">
                  <Button size="lg">Get Started</Button>
                </Link>
                <Link href="/auth/login">
                  <Button variant="outline" size="lg">Sign In</Button>
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Features Grid */}
        <section className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="card-hover">
            <CardHeader>
              <CardTitle>Share Surplus Food</CardTitle>
              <CardDescription>
                Easily list and share your surplus food items with the community.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary">
                Reduce food waste by connecting with people who can use your surplus items.
              </p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <CardTitle>Find Food Near You</CardTitle>
              <CardDescription>
                Discover available food items in your local area.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary">
                Browse through listings and find food items that match your needs.
              </p>
            </CardContent>
          </Card>

          <Card className="card-hover">
            <CardHeader>
              <CardTitle>Build Community</CardTitle>
              <CardDescription>
                Connect with neighbors and build lasting relationships.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary">
                Join a community of people committed to reducing waste and helping others.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Quick Actions - Only show if authenticated */}
        {isAuthenticated && (
          <section className="bg-surface rounded-lg p-6 mb-8">
            <h3 className="text-2xl font-semibold text-text-primary mb-4">Quick Actions</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <Link href="/search">
                  <Input placeholder="Search for food items..." />
                  <Button className="w-full">Search</Button>
                </Link>
              </div>
              <div className="space-y-4">
                <Link href="/search">
                  <Input placeholder="Enter your location..." />
                  <Button className="w-full">Find Nearby</Button>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Stats */}
        <section className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-primary mb-2">1,234</div>
              <div className="text-text-secondary">Active Users</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-success mb-2">5,678</div>
              <div className="text-text-secondary">Items Shared</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-info mb-2">890</div>
              <div className="text-text-secondary">Communities</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-warning mb-2">12.5k</div>
              <div className="text-text-secondary">Lbs Saved</div>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-text-secondary">
            <p>&copy; 2024 FoodShare Network. All rights reserved.</p>
            <p className="mt-2">Building a more sustainable and connected world, one meal at a time.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
