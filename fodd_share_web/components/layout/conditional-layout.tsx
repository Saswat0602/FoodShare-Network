"use client"

import { usePathname } from "next/navigation"
import { MainLayout } from "./main-layout"

interface ConditionalLayoutProps {
  children: React.ReactNode
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname()
  
  // Check if current path is an auth page or admin page
  const isAuthPage = pathname?.startsWith('/auth/') || pathname === '/auth'
  const isAdminPage = pathname?.startsWith('/admin/') || pathname === '/admin'
  
  if (isAuthPage || isAdminPage) {
    // For auth pages and admin pages, render children without navbar and footer
    return <>{children}</>
  }
  
  // For non-auth and non-admin pages, render with navbar and footer
  return <MainLayout>{children}</MainLayout>
}
