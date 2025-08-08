"use client"

import * as React from "react"
import {
  ToastProvider as RadixToastProvider,
  ToastViewport,
} from "@/components/ui/toast"
import { ToastRenderer } from "@/components/ui/toast-renderer"

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <RadixToastProvider>
      {children}
      <ToastRenderer />
      <ToastViewport />
    </RadixToastProvider>
  )
}
