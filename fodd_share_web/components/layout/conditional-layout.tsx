"use client"

import { usePathname } from "next/navigation"
import { MainLayout } from "./main-layout"

interface ConditionalLayoutProps {
  children: React.ReactNode
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname()
  
  // Check if current path is an auth page
  const isAuthPage = pathname?.startsWith('/auth/') || pathname === '/auth'
  
  if (isAuthPage) {
    // For auth pages, render children without navbar and footer
    return <>{children}</>
  }
  
  // For non-auth pages, render with navbar and footer
  return <MainLayout>{children}</MainLayout>
}
