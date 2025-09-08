"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSelector } from "react-redux"
import { RootState } from "../../redux/store"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { RealTimeIndicator } from "@/components/RealTimeIndicator"
import { motion, AnimatePresence } from "framer-motion"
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
  Shield,
  Menu,
  X,
  Target
} from "lucide-react"

const navigation = [
  { name: "Home", href: "/dashboard", icon: Home },
  { name: "Donations", href: "/donations", icon: Package },
  { name: "Claims", href: "/claims", icon: Heart },
  { name: "Matching", href: "/matching", icon: Target },
  { name: "Pickups", href: "/pickups", icon: Search },
  { name: "Ratings", href: "/ratings", icon: Users },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Schedule", href: "/schedule", icon: Calendar },
  { name: "Social", href: "/social", icon: MessageSquare },
]

export function Navigation() {
  const pathname = usePathname()
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  // Handle hydration
  useEffect(() => {
    setMounted(true)
  }, [])

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [pathname])

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMobileMenuOpen])

  if (!mounted) return null

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-2 transition-all duration-300 hover:scale-105">
              <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110">
                <span className="text-on-primary font-bold text-lg">F</span>
              </div>
              <span className="text-xl font-bold text-foreground hover:text-primary transition-colors duration-300">FoodShare</span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          {isAuthenticated && (
            <div className="hidden lg:flex items-center space-x-2 ml-12">
              {navigation.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "relative flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 ease-out group",
                      isActive
                        ? "text-primary bg-primary/5 border border-primary/20 shadow-sm"
                        : "text-muted-foreground hover:text-primary hover:bg-muted/50"
                    )}
                  >
                    <item.icon className={cn(
                      "h-4 w-4 transition-all duration-300",
                      isActive ? "scale-110" : "group-hover:scale-110"
                    )} />
                    <span className="transition-all duration-300">{item.name}</span>
                  </Link>
                )
              })}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center space-x-3">
            {isAuthenticated && <RealTimeIndicator />}
            <ThemeToggle />
            
            {isAuthenticated ? (
              <>
                {/* Admin Panel Access */}
                {user?.role === 'ADMIN' && (
                  <Link href="/admin">
                    <Button variant="ghost" size="sm" className="hidden md:flex transition-all duration-300 hover:bg-red-50 hover:text-red-600 border border-red-200 hover:border-red-300">
                      <Shield className="mr-2 h-4 w-4" />
                      Admin
                    </Button>
                  </Link>
                )}
                
                <Link href="/settings">
                  <Button variant="ghost" size="sm" className="hidden md:flex transition-all duration-300 hover:bg-primary/10 group">
                    <motion.div
                      whileHover={{ rotate: 180 }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                    >
                      <Settings className="h-4 w-4" />
                    </motion.div>
                  </Button>
                </Link>
                
                <Link href="/profile">
                  <Button variant="outline" size="sm" className="hidden md:flex transition-all duration-300 hover:shadow-lg hover:bg-primary hover:text-white hover:scale-105">
                    <User className="mr-2 h-4 w-4" />
                    {user?.profile?.firstName || 'Profile'}
                  </Button>
                </Link>
              </>
            ) : (
              <Link href="/auth/login">
                <Button size="sm" className="transition-all duration-300 hover:shadow-lg hover:scale-105">
                  Sign In
                </Button>
              </Link>
            )}

            {/* Mobile Menu Button */}
            {isAuthenticated && (
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden p-2 relative z-50"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle mobile menu"
              >
                <AnimatePresence mode="wait">
                  {isMobileMenuOpen ? (
                    <motion.div
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <X className="h-5 w-5" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="menu"
                      initial={{ rotate: 90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: -90, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Menu className="h-5 w-5" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        <AnimatePresence>
          {isAuthenticated && isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="lg:hidden overflow-hidden"
            >
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="pt-4 pb-3 border-t border-border"
              >
                {/* Mobile Navigation Grid */}
                <div className="grid grid-cols-1 gap-2 mb-4">
                  {navigation.map((item, index) => {
                    const isActive = pathname === item.href
                    return (
                      <motion.div
                        key={item.name}
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
                      >
                        <Link
                          href={item.href}
                          className={cn(
                            "flex items-center space-x-3 p-4 rounded-lg text-sm font-medium transition-all duration-300 ease-out",
                            isActive
                              ? "text-primary bg-primary/10 border border-primary/20 shadow-sm"
                              : "text-muted-foreground hover:text-primary hover:bg-muted/50 hover:border-primary/10 border border-transparent"
                          )}
                        >
                          <item.icon className={cn(
                            "h-5 w-5 transition-all duration-300",
                            isActive ? "scale-110" : ""
                          )} />
                          <span className="text-base">{item.name}</span>
                        </Link>
                      </motion.div>
                    )
                  })}
                </div>
                
                {/* Mobile Actions */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                  className="space-y-2"
                >
                  {user?.role === 'ADMIN' && (
                    <Link href="/admin">
                      <Button variant="ghost" size="sm" className="w-full justify-start transition-all duration-300 hover:bg-red-50 hover:text-red-600 border border-red-200 p-4">
                        <Shield className="mr-3 h-5 w-5" />
                        <span className="text-base">Admin Panel</span>
                      </Button>
                    </Link>
                  )}
                  
                  <Link href="/settings">
                    <Button variant="ghost" size="sm" className="w-full justify-start transition-all duration-300 hover:bg-primary/10 p-4 group">
                      <motion.div
                        whileHover={{ rotate: 180 }}
                        transition={{ duration: 0.5, ease: "easeInOut" }}
                      >
                        <Settings className="mr-3 h-5 w-5" />
                      </motion.div>
                      <span className="text-base">Settings</span>
                    </Button>
                  </Link>
                  
                  <Link href="/profile">
                    <Button variant="outline" size="sm" className="w-full justify-start transition-all duration-300 hover:bg-primary hover:text-white p-4">
                      <User className="mr-3 h-5 w-5" />
                      <span className="text-base">Profile</span>
                    </Button>
                  </Link>
                </motion.div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
} 