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
    <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <section className="text-center mb-12">
          <h2 className="text-4xl font-bold text-text-primary mb-4 hover:text-primary transition-colors duration-300">
            Welcome to FoodShare Network
          </h2>
          <p className="text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
            Connect with your community to share surplus food, reduce waste, and build meaningful relationships.
          </p>
          <div className="flex gap-4 justify-center">
            {isAuthenticated ? (
              <>
                <Link href="/dashboard">
                  <Button size="lg" className="hover:scale-105 transition-transform duration-200 hover:shadow-lg">
                    Go to Dashboard
                  </Button>
                </Link>
                <Link href="/donations/create">
                  <Button variant="outline" size="lg" className="hover:scale-105 transition-transform duration-200 hover:shadow-lg hover:bg-primary hover:text-white">
                    Share Food
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/register">
                  <Button size="lg" className="hover:scale-105 transition-transform duration-200 hover:shadow-lg">
                    Get Started
                  </Button>
                </Link>
                <Link href="/auth/login">
                  <Button variant="outline" size="lg" className="hover:scale-105 transition-transform duration-200 hover:shadow-lg hover:bg-primary hover:text-white">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </section>

        {/* Features Grid */}
        <section className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="group hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-primary/20">
            <CardHeader>
              <CardTitle className="group-hover:text-primary transition-colors duration-300">Share Surplus Food</CardTitle>
              <CardDescription>
                Easily list and share your surplus food items with the community.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary group-hover:text-text-primary transition-colors duration-300">
                Reduce food waste by connecting with people who can use your surplus items.
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-primary/20">
            <CardHeader>
              <CardTitle className="group-hover:text-primary transition-colors duration-300">Find Food Near You</CardTitle>
              <CardDescription>
                Discover available food items in your local area.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary group-hover:text-text-primary transition-colors duration-300">
                Browse through listings and find food items that match your needs.
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-primary/20">
            <CardHeader>
              <CardTitle className="group-hover:text-primary transition-colors duration-300">Build Community</CardTitle>
              <CardDescription>
                Connect with neighbors and build lasting relationships.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-text-secondary group-hover:text-text-primary transition-colors duration-300">
                Join a community of people committed to reducing waste and helping others.
              </p>
            </CardContent>
          </Card>
        </section>

        {/* Quick Actions - Only show if authenticated */}
        {isAuthenticated && (
          <section className="bg-surface rounded-lg p-6 mb-8 hover:shadow-lg transition-shadow duration-300">
            <h3 className="text-2xl font-semibold text-text-primary mb-4 hover:text-primary transition-colors duration-300">Quick Actions</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <Link href="/search">
                  <Input placeholder="Search for food items..." className="hover:border-primary/50 transition-colors duration-200 focus:border-primary" />
                  <Button className="w-full hover:scale-105 transition-transform duration-200 hover:shadow-lg">Search</Button>
                </Link>
              </div>
              <div className="space-y-4">
                <Link href="/search">
                  <Input placeholder="Enter your location..." className="hover:border-primary/50 transition-colors duration-200 focus:border-primary" />
                  <Button className="w-full hover:scale-105 transition-transform duration-200 hover:shadow-lg">Find Nearby</Button>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Stats */}
        <section className="grid md:grid-cols-4 gap-4 mb-8">
          <Card className="group hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer">
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-primary mb-2 group-hover:scale-110 transition-transform duration-300">1,234</div>
              <div className="text-text-secondary group-hover:text-primary transition-colors duration-300">Active Users</div>
            </CardContent>
          </Card>
          <Card className="group hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer">
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-success mb-2 group-hover:scale-110 transition-transform duration-300">5,678</div>
              <div className="text-text-secondary group-hover:text-success transition-colors duration-300">Items Shared</div>
            </CardContent>
          </Card>
          <Card className="group hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer">
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-info mb-2 group-hover:scale-110 transition-transform duration-300">890</div>
              <div className="text-text-secondary group-hover:text-info transition-colors duration-300">Communities</div>
            </CardContent>
          </Card>
          <Card className="group hover:shadow-lg hover:scale-105 transition-all duration-300 cursor-pointer">
            <CardContent className="text-center py-6">
              <div className="text-3xl font-bold text-warning mb-2 group-hover:scale-110 transition-transform duration-300">12.5k</div>
              <div className="text-text-secondary group-hover:text-warning transition-colors duration-300">Lbs Saved</div>
            </CardContent>
          </Card>
        </section>
      </div>
  )
}
