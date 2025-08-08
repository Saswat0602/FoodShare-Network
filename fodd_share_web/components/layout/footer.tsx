"use client"

import Link from "next/link"
import { 
  Heart, 
  Mail, 
  Phone, 
  MapPin, 
  Facebook, 
  Twitter, 
  Instagram,
  Github
} from "lucide-react"

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-on-primary font-bold text-sm">F</span>
              </div>
              <span className="text-xl font-bold text-text-primary">FoodShare</span>
            </div>
            <p className="text-sm text-text-secondary">
              Connecting communities through food sharing. Reduce waste, help others, and build meaningful connections.
            </p>
            <div className="flex items-center space-x-2 text-sm text-text-secondary">
              <Heart className="h-4 w-4 text-red-500" />
              <span>Made with love for the community</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="font-semibold text-text-primary">Quick Links</h3>
            <div className="space-y-2">
              <Link href="/donations" className="block text-sm text-text-secondary hover:text-primary transition-colors duration-200 hover:translate-x-1">
                Donate Food
              </Link>
              <Link href="/claims" className="block text-sm text-text-secondary hover:text-primary transition-colors duration-200 hover:translate-x-1">
                Find Food
              </Link>
              <Link href="/schedule" className="block text-sm text-text-secondary hover:text-primary transition-colors duration-200 hover:translate-x-1">
                Schedule Pickup
              </Link>
              <Link href="/analytics" className="block text-sm text-text-secondary hover:text-primary transition-colors duration-200 hover:translate-x-1">
                Impact Analytics
              </Link>
            </div>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="font-semibold text-text-primary">Support</h3>
            <div className="space-y-2">
              <Link href="/help" className="block text-sm text-text-secondary hover:text-primary transition-colors duration-200 hover:translate-x-1">
                Help Center
              </Link>
              <Link href="/contact" className="block text-sm text-text-secondary hover:text-primary transition-colors duration-200 hover:translate-x-1">
                Contact Us
              </Link>
              <Link href="/faq" className="block text-sm text-text-secondary hover:text-primary transition-colors duration-200 hover:translate-x-1">
                FAQ
              </Link>
              <Link href="/safety" className="block text-sm text-text-secondary hover:text-primary transition-colors duration-200 hover:translate-x-1">
                Safety Guidelines
              </Link>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="font-semibold text-text-primary">Contact</h3>
            <div className="space-y-2 text-sm text-text-secondary">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4" />
                <span>hello@foodshare.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="h-4 w-4" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="h-4 w-4" />
                <span>123 Community St, City, State</span>
              </div>
            </div>
            
            {/* Social Media */}
            <div className="flex items-center space-x-3 pt-2">
              <Link href="#" className="text-text-secondary hover:text-primary transition-colors duration-200 hover:scale-110">
                <Facebook className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-text-secondary hover:text-primary transition-colors duration-200 hover:scale-110">
                <Twitter className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-text-secondary hover:text-primary transition-colors duration-200 hover:scale-110">
                <Instagram className="h-5 w-5" />
              </Link>
              <Link href="#" className="text-text-secondary hover:text-primary transition-colors duration-200 hover:scale-110">
                <Github className="h-5 w-5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-border mt-8 pt-6">
          <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
            <div className="text-sm text-text-secondary">
              © 2024 FoodShare Network. All rights reserved.
            </div>
            <div className="flex items-center space-x-6 text-sm text-text-secondary">
              <Link href="/privacy" className="hover:text-primary transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-primary transition-colors">
                Terms of Service
              </Link>
              <Link href="/cookies" className="hover:text-primary transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
