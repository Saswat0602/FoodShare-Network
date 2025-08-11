"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSelector } from "react-redux"
import { RootState } from "../../redux/store"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { RealTimeIndicator } from "@/components/RealTimeIndicator"
import { 
  Home, 
  Package, 
  Heart, 
  User, 
  Search, 
  BarChart3, 
  Calendar,
  Users,
  MessageSquare,
  Settings,
  Shield
} from "lucide-react"

const navigation = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Donations", href: "/donations", icon: Package },
  { name: "Claims", href: "/claims", icon: Heart },
  { name: "Pickups", href: "/pickups", icon: Search },
  { name: "Ratings", href: "/ratings", icon: Users },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Schedule", href: "/schedule", icon: Calendar },
  { name: "Social", href: "/social", icon: MessageSquare },
]

export function Navigation() {
  const pathname = usePathname()
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)

  return (
    <nav className="border-b border-border bg-surface">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2 hover:scale-105 transition-transform duration-200">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center hover:bg-primary/80 transition-colors duration-200">
                <span className="text-on-primary font-bold text-sm">F</span>
              </div>
              <span className="text-xl font-bold text-text-primary hover:text-primary transition-colors duration-200">FoodShare</span>
            </Link>
          </div>

          {/* Navigation Links - Only show if authenticated */}
          {isAuthenticated && (
            <div className="hidden md:flex items-center space-x-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 hover:text-primary hover:scale-105",
                    pathname === item.href
                      ? "text-primary bg-primary/10"
                      : "text-text-secondary hover:bg-surface"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center space-x-4">
            {isAuthenticated && <RealTimeIndicator />}
            <ThemeToggle />
            {isAuthenticated ? (
              <>
                {/* Admin Panel Access - Only show for admin users */}
                {user?.role === 'ADMIN' && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="hover:scale-105 transition-transform duration-200 hover:bg-red-50 hover:text-red-600 border border-red-200">
                      <Shield className="mr-2 h-4 w-4" />
                      Admin
                    </Button>
                  </Link>
                )}
                
                <Link href="/settings">
                  <Button variant="ghost" size="sm" className="hover:scale-105 transition-transform duration-200 hover:bg-primary/10">
                    <Settings className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/profile">
                  <Button variant="outline" size="sm" className="hover:scale-105 transition-transform duration-200 hover:shadow-lg hover:bg-primary hover:text-white">
                    <User className="mr-2 h-4 w-4" />
                    {user?.profile?.firstName || 'Profile'}
                  </Button>
                </Link>
              </>
            ) : (
              <Link href="/auth/login">
                <Button size="sm" className="hover:scale-105 transition-transform duration-200 hover:shadow-lg">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
} 