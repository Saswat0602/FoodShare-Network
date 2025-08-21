"use client"

import { useSelector } from "react-redux"
import { RootState } from "../redux/store"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"

export default function HomePage() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth)

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="text-center mb-12">
        <h1 className="text-4xl md:text-6xl font-bold text-text-primary mb-4">
          Share Food, <span className="text-primary">Save Lives</span>
        </h1>
        <p className="text-xl text-text-secondary mb-8 max-w-2xl mx-auto">
          Connect with your community to share surplus food and reduce waste. 
          Every donation makes a difference.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/donations/create">
            <Button size="lg" className="hover:shadow-lg transition-shadow duration-200">
              Donate Food
            </Button>
          </Link>
          <Link href="/search">
            <Button variant="outline" size="lg" className="hover:shadow-lg transition-shadow duration-200">
              Find Food
            </Button>
          </Link>
        </div>
      </section>

      {/* Quick Actions - Only show if authenticated */}
      {isAuthenticated && (
        <section className="bg-surface rounded-lg p-6 mb-8 hover:shadow-lg transition-shadow duration-300">
          <h3 className="text-2xl font-semibold text-text-primary mb-4 hover:text-primary transition-colors duration-300">Quick Actions</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <Link href="/search">
                <Input placeholder="Search for food items..." className="hover:border-primary/50 transition-colors duration-200 focus:border-primary" />
                <Button className="w-full hover:shadow-lg transition-shadow duration-200">Search</Button>
              </Link>
            </div>
            <div className="space-y-4">
              <Link href="/search">
                <Input placeholder="Enter your location..." className="hover:border-primary/50 transition-colors duration-200 focus:border-primary" />
                <Button className="w-full hover:shadow-lg transition-shadow duration-200">Find Nearby</Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Stats */}
      <section className="grid md:grid-cols-4 gap-4 mb-8">
        <Card className="group hover:shadow-lg transition-shadow duration-300 cursor-pointer">
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-primary mb-2 transition-colors duration-300">1,234</div>
            <div className="text-text-secondary group-hover:text-primary transition-colors duration-300">Active Users</div>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-lg transition-shadow duration-300 cursor-pointer">
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-success mb-2 transition-colors duration-300">5,678</div>
            <div className="text-text-secondary group-hover:text-success transition-colors duration-300">Items Shared</div>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-lg transition-shadow duration-300 cursor-pointer">
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-info mb-2 transition-colors duration-300">890</div>
            <div className="text-text-secondary group-hover:text-info transition-colors duration-300">Communities</div>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-lg transition-shadow duration-300 cursor-pointer">
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-warning mb-2 transition-colors duration-300">12.5k</div>
            <div className="text-text-secondary group-hover:text-warning transition-colors duration-300">Lbs Saved</div>
          </CardContent>
        </Card>
      </section>

      {/* Features */}
      <section className="grid md:grid-cols-3 gap-8 mb-12">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-text-primary mb-2">Community First</h3>
          <p className="text-text-secondary">Connect with neighbors and build stronger communities through food sharing.</p>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-text-primary mb-2">Reduce Waste</h3>
          <p className="text-text-secondary">Help prevent food waste by sharing surplus items with those who need them.</p>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-text-primary mb-2">Safe & Secure</h3>
          <p className="text-text-secondary">Verified users and safety guidelines ensure secure food sharing experiences.</p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-on-primary rounded-lg p-8 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Make a Difference?</h2>
        <p className="text-lg mb-6 opacity-90">Join thousands of users already sharing food in their communities.</p>
        <Link href="/auth/register">
          <Button size="lg" variant="secondary" className="hover:shadow-lg transition-shadow duration-200">
            Get Started Today
          </Button>
        </Link>
      </section>
    </div>
  )
}
