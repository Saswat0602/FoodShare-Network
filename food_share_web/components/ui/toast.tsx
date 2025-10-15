"use client"

import { Toaster } from "sonner"
import { useTheme } from "next-themes"

export function ToastProvider() {
  const { theme } = useTheme()

  return (
    <Toaster
      theme={theme as "light" | "dark" | "system"}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-card group-[.toaster]:text-card-foreground group-[.toaster]:border-white group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
          success: "group-[.toaster]:border-green-500 group-[.toaster]:bg-green-900/20 group-[.toaster]:text-green-400",
          error: "group-[.toaster]:border-red-500 group-[.toaster]:bg-red-900/20 group-[.toaster]:text-red-400",
          warning: "group-[.toaster]:border-yellow-500 group-[.toaster]:bg-yellow-900/20 group-[.toaster]:text-yellow-400",
          info: "group-[.toaster]:border-blue-500 group-[.toaster]:bg-blue-900/20 group-[.toaster]:text-blue-400",
        },
      }}
    />
  )
}
