"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { 
  ArrowLeft, 
  Upload, 
  MapPin, 
  Calendar, 
  Package, 
  Info,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Navigation } from "@/components/layout/navigation"

const foodCategories = [
  { id: "vegetables", name: "Vegetables", color: "#4ECDC4" },
  { id: "fruits", name: "Fruits", color: "#FF6B6B" },
  { id: "dairy", name: "Dairy", color: "#45B7D1" },
  { id: "bread", name: "Bread & Pastries", color: "#F7DC6F" },
  { id: "canned", name: "Canned Goods", color: "#BB8FCE" },
  { id: "frozen", name: "Frozen Foods", color: "#85C1E9" },
  { id: "pantry", name: "Pantry Items", color: "#F8C471" },
  { id: "beverages", name: "Beverages", color: "#82E0AA" },
  { id: "snacks", name: "Snacks", color: "#F1948A" },
  { id: "meals", name: "Prepared Meals", color: "#85C1E9" },
  { id: "other", name: "Other", color: "#BDC3C7" },
]

export default function CreateDonationPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [images, setImages] = useState<File[]>([])
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    quantity: "",
    unit: "pieces",
    expiryDate: "",
    pickupLocation: "",
    pickupInstructions: "",
    contactPhone: "",
    contactEmail: "",
    allergens: "",
    storageInstructions: "",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImages = Array.from(e.target.files)
      setImages([...images, ...newImages])
    }
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    // TODO: Implement donation creation logic
    console.log("Creating donation:", formData)
    console.log("Images:", images)
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      router.push("/donations")
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Link href="/donations" className="text-text-secondary hover:text-primary">
              <ArrowLeft className="h-6 w-6" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-text-primary">Create Donation</h1>
              <p className="text-text-secondary">Share your surplus food with the community</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Tell us about the food you're donating</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="title" className="text-sm font-medium text-text-primary">
                  Food Item Title *
                </label>
                <Input
                  id="title"
                  name="title"
                  placeholder="e.g., Fresh Vegetables, Bread & Pastries"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium text-text-primary">
                  Description *
                </label>
                <textarea
                  id="description"
                  name="description"
                  placeholder="Describe the food items, their condition, and any relevant details..."
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full h-24 rounded-md border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="category" className="text-sm font-medium text-text-primary">
                    Category *
                  </label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full h-10 rounded-md border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                  >
                    <option value="">Select category</option>
                    {foodCategories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="quantity" className="text-sm font-medium text-text-primary">
                    Quantity *
                  </label>
                  <div className="flex space-x-2">
                    <Input
                      id="quantity"
                      name="quantity"
                      type="number"
                      placeholder="Amount"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      className="flex-1"
                      required
                    />
                    <select
                      name="unit"
                      value={formData.unit}
                      onChange={handleInputChange}
                      className="h-10 rounded-md border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="pieces">Pieces</option>
                      <option value="lbs">Pounds</option>
                      <option value="kg">Kilograms</option>
                      <option value="cans">Cans</option>
                      <option value="packages">Packages</option>
                      <option value="bottles">Bottles</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="expiryDate" className="text-sm font-medium text-text-primary">
                  Expiry Date
                </label>
                <Input
                  id="expiryDate"
                  name="expiryDate"
                  type="date"
                  value={formData.expiryDate}
                  onChange={handleInputChange}
                />
              </div>
            </CardContent>
          </Card>

          {/* Images */}
          <Card>
            <CardHeader>
              <CardTitle>Photos</CardTitle>
              <CardDescription>Add photos to help recipients see what you're offering</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-text-secondary mx-auto mb-2" />
                <p className="text-sm text-text-secondary mb-2">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-text-secondary mb-4">
                  PNG, JPG up to 10MB each
                </p>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label htmlFor="image-upload">
                  <Button variant="outline" asChild>
                    <span>Choose Files</span>
                  </Button>
                </label>
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative">
                      <div className="aspect-square bg-divider rounded-lg flex items-center justify-center">
                        <Package className="h-8 w-8 text-text-secondary" />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-error text-on-primary rounded-full p-1"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Pickup Information */}
          <Card>
            <CardHeader>
              <CardTitle>Pickup Information</CardTitle>
              <CardDescription>Where and when can people pick up the food?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="pickupLocation" className="text-sm font-medium text-text-primary">
                  Pickup Location *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-text-secondary" />
                  <Input
                    id="pickupLocation"
                    name="pickupLocation"
                    placeholder="Enter pickup address or location"
                    value={formData.pickupLocation}
                    onChange={handleInputChange}
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="pickupInstructions" className="text-sm font-medium text-text-primary">
                  Pickup Instructions
                </label>
                <textarea
                  id="pickupInstructions"
                  name="pickupInstructions"
                  placeholder="Any specific instructions for pickup (e.g., call when arriving, ring doorbell, etc.)"
                  value={formData.pickupInstructions}
                  onChange={handleInputChange}
                  className="w-full h-20 rounded-md border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Additional Information */}
          <Card>
            <CardHeader>
              <CardTitle>Additional Information</CardTitle>
              <CardDescription>Help recipients make informed decisions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="allergens" className="text-sm font-medium text-text-primary">
                  Allergens
                </label>
                <Input
                  id="allergens"
                  name="allergens"
                  placeholder="e.g., Contains nuts, dairy, gluten"
                  value={formData.allergens}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="storageInstructions" className="text-sm font-medium text-text-primary">
                  Storage Instructions
                </label>
                <textarea
                  id="storageInstructions"
                  name="storageInstructions"
                  placeholder="How should the food be stored? (e.g., refrigerate, keep in cool place)"
                  value={formData.storageInstructions}
                  onChange={handleInputChange}
                  className="w-full h-20 rounded-md border border-border bg-input px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>How can people reach you about this donation?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="contactPhone" className="text-sm font-medium text-text-primary">
                    Phone Number
                  </label>
                  <Input
                    id="contactPhone"
                    name="contactPhone"
                    type="tel"
                    placeholder="Your phone number"
                    value={formData.contactPhone}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="contactEmail" className="text-sm font-medium text-text-primary">
                    Email Address
                  </label>
                  <Input
                    id="contactEmail"
                    name="contactEmail"
                    type="email"
                    placeholder="Your email address"
                    value={formData.contactEmail}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex gap-4">
            <Link href="/donations" className="flex-1">
              <Button variant="outline" className="w-full">
                Cancel
              </Button>
            </Link>
            <Button type="submit" className="flex-1" disabled={isLoading}>
              {isLoading ? "Creating..." : "Create Donation"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  )
} 