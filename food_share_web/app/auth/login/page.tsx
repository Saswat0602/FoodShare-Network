"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Mail, Lock, ArrowLeft, ChevronDown, ChevronUp, Copy, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertError } from "@/components/ui/alert"
import { useAuthWeb } from "@/hooks/useAuthWeb"
import { useSelector } from "react-redux"
import { RootState } from "@/redux/store"
import { cn } from "@/lib/utils"
import { validateEmail, validatePassword } from "@/lib/validation-messages"

export default function LoginPage() {
  const router = useRouter()
  const { user, error: authError } = useSelector((state: RootState) => state.auth)
  const { login, loading, error, clearError } = useAuthWeb()
  const [showPassword, setShowPassword] = useState(false)
  const [showDevCredentials, setShowDevCredentials] = useState(false)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [formErrors, setFormErrors] = useState<{ email?: string; password?: string }>({})
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })


  // Development credentials for testing
  const devCredentials = [
    {
      name: "Admin User",
      email: "admin@foodshare.app",
      password: "password123",
      role: "ADMIN",
      description: "System administrator with full access"
    },
    {
      name: "Sarah Johnson (Donor)",
      email: "sarah.johnson@example.com", 
      password: "password123",
      role: "DONOR",
      description: "Active food donor with 45 donations"
    },
    {
      name: "Community Food Bank",
      email: "info@communityfoodbank.org",
      password: "password123", 
      role: "CHARITY",
      description: "Food bank organization"
    },
    {
      name: "Emma (Volunteer)",
      email: "volunteer@foodshare.app",
      password: "password123",
      role: "VOLUNTEER", 
      description: "Community volunteer"
    }
  ]

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      router.push("/dashboard")
    }
  }, [user, router])


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
    // Clear field-specific error when user starts typing
    if (formErrors[e.target.name as keyof typeof formErrors]) {
      setFormErrors(prev => ({ ...prev, [e.target.name]: undefined }))
    }
    // Don't clear auth errors immediately - let them persist for a bit
    // if (error || authError) {
    //   clearError()
    // }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    
    // Clear previous errors
    setFormErrors({})
    
    // Validate form using custom validation
    const errors: { email?: string; password?: string } = {}
    
    const emailError = validateEmail(formData.email)
    if (emailError) {
      errors.email = emailError
    }
    
    const passwordError = validatePassword(formData.password)
    if (passwordError) {
      errors.password = passwordError
    }
    
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors)
      return
    }

    try {
      const result = await login(formData)
      
      if (result.type === 'auth/login/fulfilled') {
        router.push("/dashboard")
      }
      // Error handling is done by Redux - the error will be displayed via the error state
    } catch (error) {
      console.error("Login failed:", error)
      // Error is already handled by Redux, no need to do anything here
    }
  }

  const handleGoogleLogin = async () => {
    // For web, we'll need to implement Google OAuth
    // This is a placeholder for now
    console.log("Google login clicked")
    // You can integrate with Google OAuth here
  }

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const fillCredentials = (email: string, password: string) => {
    setFormData({ email, password })
    setFormErrors({})
    // Clear auth errors when filling credentials
    if (error || authError) {
      clearError()
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card>
          <CardHeader className="space-y-1">
            <div className="flex items-center space-x-2">
              <Link href="/" className="text-text-secondary hover:text-primary">
                <ArrowLeft className="h-4 w-4" />
              </Link>
              <CardTitle className="text-2xl">Welcome back</CardTitle>
            </div>
            <CardDescription>
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {(error || authError) && (
              <AlertError>
                <div className="space-y-1">
                  <div className="font-medium">Login Failed</div>
                  <div className="text-sm">
                    {(() => {
                      const errorMessage = error || authError || '';
                      if (errorMessage.includes('401') || errorMessage.includes('Unauthorized') || errorMessage.includes('Invalid credentials')) {
                        return 'Invalid email or password. Please check your credentials and try again.';
                      } else if (errorMessage.includes('Network') || errorMessage.includes('timeout')) {
                        return 'Unable to connect to the server. Please check your internet connection and try again.';
                      } else if (errorMessage.includes('500') || errorMessage.includes('Server')) {
                        return 'Server error occurred. Please try again later.';
                      }
                      return errorMessage;
                    })()}
                  </div>
                </div>
              </AlertError>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-text-primary">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={cn(
                      "pl-10 transition-all duration-200",
                      formErrors.email && "border-red-500 focus:border-red-500 focus:ring-red-500/20 focus:ring-2"
                    )}
                    disabled={loading}
                  />
                </div>
                {formErrors.email && (
                  <p className="text-sm text-red-500 mt-1 flex items-center">
                    <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                    {formErrors.email}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-text-primary">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className={cn(
                      "pl-10 pr-10 transition-all duration-200",
                      formErrors.password && "border-red-500 focus:border-red-500 focus:ring-red-500/20 focus:ring-2"
                    )}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-text-secondary hover:text-text-primary"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {formErrors.password && (
                  <p className="text-sm text-red-500 mt-1 flex items-center">
                    <span className="w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                    {formErrors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end">
                <Link
                  href="/auth/forgot-password"
                  className="text-sm text-primary hover:text-primary/80 hover:underline transition-colors duration-200 font-medium"
                >
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing in...</span>
                  </div>
                ) : (
                  "Sign in"
                )}
              </Button>
            </form>

            {/* Development Credentials Section */}
            {(
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-text-secondary">Development</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setShowDevCredentials(!showDevCredentials)}
                    className="w-full flex items-center justify-between p-3 text-sm border border-dashed border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
                  >
                    <span className="text-gray-600">Test Credentials</span>
                    {showDevCredentials ? (
                      <ChevronUp className="h-4 w-4 text-gray-500" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-gray-500" />
                    )}
                  </button>
                  
                  {showDevCredentials && (
                    <div className="space-y-3 p-4 bg-gray-50 rounded-lg border">
                      <div className="text-xs text-gray-600 bg-yellow-50 p-2 rounded border-l-4 border-yellow-400">
                        <strong>Note:</strong> All test users use the same password: <code className="bg-yellow-100 px-1 rounded">password123</code>
                      </div>
                      {devCredentials.map((cred, index) => (
                        <div key={index} className="p-3 bg-white rounded border space-y-2">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium text-sm text-gray-900">{cred.name}</h4>
                              <p className="text-xs text-gray-500">{cred.description}</p>
                              <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded mt-1">
                                {cred.role}
                              </span>
                            </div>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => fillCredentials(cred.email, cred.password)}
                              className="text-xs"
                            >
                              Fill
                            </Button>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="flex items-center space-x-1">
                              <span className="text-gray-500">Email:</span>
                              <span className="font-mono text-gray-700 truncate">{cred.email}</span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(cred.email, `email-${index}`)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                {copiedField === `email-${index}` ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                            <div className="flex items-center space-x-1">
                              <span className="text-gray-500">Password:</span>
                              <span className="font-mono text-gray-700">••••••••</span>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(cred.password, `password-${index}`)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                {copiedField === `password-${index}` ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Copy className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background px-2 text-text-secondary">Or continue with</span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Continue with Google
            </Button>

            <div className="text-center text-sm text-text-secondary">
                                  Don&apos;t have an account?{" "}
              <Link href="/auth/register" className="text-primary hover:underline">
                Sign up
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
} 