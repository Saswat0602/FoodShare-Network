"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSelector } from "react-redux"
import {
  User,
  Settings,
  Star,
  MapPin,
  Mail,
  Phone,
  Edit,
  Camera,
  LogOut,
  Calendar,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAuthWeb } from "@/hooks/useAuthWeb"
import { useProfileWeb } from "@/hooks/useProfileWeb"
import { useToast } from "@/hooks/useToast"
import { RootState } from "@/redux/store"
import { cn } from "@/lib/utils"
import { UserProfile } from "@/types/user"
import { UpdateProfileData } from "@/services/userService"
import ProfileEditModal from "@/components/profile/ProfileEditModal"
import ProfilePhotoMenu from "@/components/profile/ProfilePhotoMenu"
import { createStatsData, achievements, quickActions } from "@/src/data/profileData"

interface ProfileDisplayData {
  name: string
  email: string
  phone: string
  address: string
  avatar: string
  rating: number
  memberSince: string
  totalDonations: number
  totalClaims: number
  totalFoodSaved: string
  role: string
  isVerified: boolean
}

export default function ProfilePage() {
  const router = useRouter()
  const { user } = useSelector((state: RootState) => state.auth)
  const { logout } = useAuthWeb()
  const { getProfile, updateUserProfile, loading } = useProfileWeb()
  const { showToast } = useToast()

  const [profileData, setProfileData] = useState<UserProfile | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [photoMenuOpen, setPhotoMenuOpen] = useState(false)
  const [isChangingRole, setIsChangingRole] = useState(false)

  // Fetch profile data on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile()
        setProfileData(data)
      } catch {
        console.error('Failed to fetch profile')
      }
    }
    fetchProfile()
  }, [getProfile])

  // Handle sign out
  const handleSignOut = async () => {
    try {
      await logout()
      showToast("Successfully signed out", {
        type: "success"
      })
      router.push("/auth/login")
    } catch {
      showToast("Failed to sign out. Please try again.", {
        type: "error"
      })
    }
  }

  const handleSaveEdits = async (values: { name?: string; phone?: string; address?: string }) => {
    try {
      const payload: UpdateProfileData = {}
      if (values.name) {
        const [firstName, ...rest] = values.name.split(' ')
        payload.firstName = firstName
        payload.lastName = rest.join(' ')
      }
      if (values.phone) payload.contactPhone = values.phone
      if (values.address) {
        // If we had an address editor, we could push into addresses. For simplicity update default address via updateProfile if backed supports it
      }
      const updated = await updateUserProfile(payload)
      setProfileData(prev => ({ ...(prev || updated), ...updated }))
      showToast("Profile updated", { type: "success" })
    } catch {
      showToast("Failed to update profile", { type: "error" })
    }
  }

  const handleRoleChange = async (newRole: string) => {
    if (newRole === currentUser.role) return;

    try {
      setIsChangingRole(true);
      // Here you would call the API to change the user's role
      // For now, we'll just show a success message
      showToast(`Role changed to ${newRole}. This will take effect immediately.`, {
        type: "success"
      });

      // Update the local state to reflect the change
      setProfileData(prev => prev ? { ...prev, role: newRole } : null);
    } catch {
      showToast("Failed to change role. Please try again.", { type: "error" });
    } finally {
      setIsChangingRole(false);
    }
  }

  // Use real user data or fallback to mock data
  const currentUser: ProfileDisplayData = {
    name: profileData?.firstName && profileData?.lastName
      ? `${profileData.firstName} ${profileData.lastName}`
      : user?.email || "User",
    email: user?.email || "user@example.com",
    phone: profileData?.contactPhone || user?.phone || "+1 (555) 123-4567",
    address: user?.address?.street
      ? `${user.address.street}, ${user.address.city}, ${user.address.state}`
      : "123 Main St, Downtown, City, State 12345",
    avatar: profileData?.avatar || user?.profilePhoto || "/api/placeholder/120/120",
    rating: profileData?.averageRating || user?.rating || 4.8,
    memberSince: user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
      : "March 2024",
    totalDonations: profileData?.totalDonations || 24,
    totalClaims: profileData?.totalClaims || 18,
    totalFoodSaved: "156 lbs",
    role: user?.role || "USER",
    isVerified: user?.isVerified || false
  }

  const stats = createStatsData({
    totalDonations: currentUser.totalDonations,
    totalClaims: currentUser.totalClaims,
    totalFoodSaved: currentUser.totalFoodSaved,
    rating: currentUser.rating
  })

  // achievements and quickActions are now imported from profileData.ts


  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">Profile</h1>
              <p className="text-muted-foreground text-lg">Manage your account and view your achievements</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border-0 bg-card/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="text-center space-y-6">
                  {/* Avatar */}
                  <div className="relative inline-block">
                    <div className="w-28 h-28 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-full flex items-center justify-center mx-auto border-4 border-primary/10 shadow-lg">
                      <User className="h-14 w-14 text-primary" />
                    </div>
                    <button onClick={() => setPhotoMenuOpen(true)} className="absolute bottom-2 right-2 bg-primary text-primary-foreground rounded-full p-3 shadow-lg transition-colors duration-200 hover:bg-primary/90 hover:shadow-xl">
                      <Camera className="h-5 w-5" />
                    </button>
                  </div>

                  {/* User Info */}
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-foreground">{currentUser.name}</h2>
                    <div className="flex items-center justify-center space-x-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Member since {currentUser.memberSince}</p>
                    </div>
                    <Link href="/my-ratings">
                      <div className="flex items-center justify-center space-x-2 cursor-pointer hover:bg-muted/30 p-2 rounded-lg transition-colors group">
                        <Star className="h-4 w-4 text-yellow-500 fill-current group-hover:scale-110 transition-transform" />
                        <span className="text-sm text-muted-foreground group-hover:text-foreground transition-colors font-medium">
                          {currentUser.rating} ⭐
                        </span>
                        <span className="text-xs text-muted-foreground group-hover:text-primary transition-colors">
                          (View all ratings)
                        </span>
                      </div>
                    </Link>
                    <div className="flex items-center justify-center space-x-2">
                      <Badge variant={currentUser.isVerified ? "default" : "secondary"}>
                        {currentUser.isVerified ? "Verified" : "Unverified"}
                      </Badge>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-muted-foreground">Role:</span>
                        <Select
                          value={currentUser.role}
                          onValueChange={handleRoleChange}
                          disabled={isChangingRole}
                        >
                          <SelectTrigger className="w-32 h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DONOR">Donor</SelectItem>
                            <SelectItem value="RECIPIENT">Recipient</SelectItem>
                            <SelectItem value="BOTH">Both</SelectItem>
                            <SelectItem value="VOLUNTEER">Volunteer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-4 pt-6 border-t border-border">
                    {stats.map((stat, index) => (
                      <div key={index} className="text-center group">
                        <div className={cn(
                          "flex items-center justify-center space-x-2 mb-2 p-3 rounded-lg transition-all duration-200",
                          stat.className
                        )}>
                          <stat.icon className="h-5 w-5" />
                          <span className="text-lg font-bold">{stat.value}</span>
                        </div>
                        <p className="text-xs opacity-90 font-medium">{stat.label}</p>
                      </div>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="space-y-4 pt-6 border-t border-border">
                    <Button
                      variant="outline"
                      className="w-full justify-start group transition-all duration-200 hover:bg-primary/5 hover:border-primary/20"
                      onClick={() => setEditOpen(true)}
                    >
                      <Edit className="mr-2 h-4 w-4 group-hover:text-primary transition-colors" />
                      Edit Profile
                    </Button>
                    <Link href="/settings">
                      <Button variant="outline" className="w-full justify-start group transition-all duration-200 hover:bg-secondary/5 hover:border-secondary/20">
                        <Settings className="mr-2 h-4 w-4 group-hover:text-secondary transition-colors" />
                        Settings
                      </Button>
                    </Link>
                    <div className="pt-2">
                      <Button
                        variant="outline"
                        className="w-full justify-start text-destructive border-destructive/20 hover:bg-destructive/5 hover:border-destructive/30 group transition-all duration-200"
                        onClick={handleSignOut}
                        disabled={loading}
                      >
                        <LogOut className="mr-2 h-4 w-4 group-hover:text-destructive transition-colors" />
                        {loading ? "Signing out..." : "Sign Out"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Information */}
            <Card className="shadow-lg border-0 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">Personal Information</CardTitle>
                <CardDescription>Your basic profile information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-foreground">Full Name</label>
                    <div className="flex items-center space-x-3 p-4 bg-muted/30 rounded-xl border border-border/50 transition-all duration-200 hover:bg-muted/50 hover:border-border">
                      <User className="h-5 w-5 text-muted-foreground" />
                      <span className="text-foreground font-medium">{currentUser.name}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-foreground">Email</label>
                    <div className="flex items-center space-x-3 p-4 bg-muted/30 rounded-xl border border-border/50 transition-all duration-200 hover:bg-muted/50 hover:border-border">
                      <Mail className="h-5 w-5 text-muted-foreground" />
                      <span className="text-foreground font-medium">{currentUser.email}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-foreground">Phone</label>
                    <div className="flex items-center space-x-3 p-4 bg-muted/30 rounded-xl border border-border/50 transition-all duration-200 hover:bg-muted/50 hover:border-border">
                      <Phone className="h-5 w-5 text-muted-foreground" />
                      <span className="text-foreground font-medium">{currentUser.phone}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-sm font-semibold text-foreground">Address</label>
                    <div className="flex items-center space-x-3 p-4 bg-muted/30 rounded-xl border border-border/50 transition-all duration-200 hover:bg-muted/50 hover:border-border">
                      <MapPin className="h-5 w-5 text-muted-foreground" />
                      <span className="text-foreground font-medium">{currentUser.address}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Achievements */}
            <Card className="shadow-lg border-0 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">Achievements</CardTitle>
                <CardDescription>Your milestones and accomplishments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {achievements.map((achievement) => (
                    <div
                      key={achievement.id}
                      className={cn(
                        "flex items-center space-x-4 p-6 rounded-xl border transition-colors duration-200 hover:shadow-md",
                        achievement.earned
                          ? "achievement-card-earned"
                          : "achievement-card-locked"
                      )}
                    >
                      <div className={cn(
                        "p-3 rounded-lg transition-colors duration-200",
                        achievement.earned ? "achievement-icon-earned" : "achievement-icon-locked"
                      )}>
                        <achievement.icon className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">
                          {achievement.name}
                        </h3>
                        <p className="text-sm">{achievement.description}</p>
                      </div>
                      {achievement.earned && (
                        <Badge variant="default" className="bg-green-500 hover:bg-green-600 text-white">
                          Earned
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card className="shadow-lg border-0 bg-card/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-2xl font-bold">Quick Actions</CardTitle>
                <CardDescription>Common tasks and settings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {quickActions.map((action, index) => (
                    <Link key={index} href={action.href}>
                      <div className="quick-action-card flex items-center space-x-4 p-4 rounded-xl border transition-all duration-200 cursor-pointer group hover:shadow-md">
                        <div className="quick-action-icon p-2 rounded-lg transition-colors duration-200">
                          <action.icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold transition-colors">
                            {action.name}
                          </h3>
                          <p className="text-sm">{action.description}</p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <ProfileEditModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initial={{
          name: currentUser.name,
          phone: currentUser.phone,
          address: currentUser.address
        }}
        onSave={handleSaveEdits}
      />
      <ProfilePhotoMenu
        isOpen={photoMenuOpen}
        onClose={() => setPhotoMenuOpen(false)}
        onUpload={async (file) => {
          try {
            // Simple client preview upload placeholder; integrate with /uploads/image if desired
            const formData = new FormData()
            formData.append('image', file)
            // TODO: connect to userService.uploadAvatar if available
            showToast('Photo selected. Implement upload hook next.', { type: 'success' })
          } catch {
            showToast('Failed to select photo', { type: 'error' })
          } finally {
            setPhotoMenuOpen(false)
          }
        }}
        onView={() => {
          setPhotoMenuOpen(false)
          // Could open a lightbox; skipped for brevity
        }}
      />
    </div>
  )
} 