"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Handle hydration
  React.useEffect(() => {
    setMounted(true)
  }, [])

  // Toggle strictly between light and dark using the resolved theme to avoid system-induced bounce
  const toggleTheme = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark"
    setTheme(next)
  }

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        className="h-9 w-9 animate-pulse"
        disabled
      >
        <div className="h-[1.2rem] w-[1.2rem] bg-muted-foreground/20 rounded" />
      </Button>
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className="h-9 w-9 relative overflow-hidden transition-all duration-300 hover:scale-110 hover:bg-primary/10 group"
    >
      <div className="relative transition-all duration-500 ease-out">
        {isDark ? (
          <Sun className="h-[1.2rem] w-[1.2rem] text-yellow-500 group-hover:rotate-90 transition-all duration-500" />
        ) : (
          <Moon className="h-[1.2rem] w-[1.2rem] text-blue-600 group-hover:-rotate-12 transition-all duration-500" />
        )}
      </div>
      
      {/* Ripple effect */}
      <div className="absolute inset-0 bg-primary/20 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300 ease-out" />
      
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}