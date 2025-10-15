"use client"

import * as React from "react"
import { ToastProvider as SonnerToastProvider } from "@/components/ui/toast"

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <SonnerToastProvider />
    </>
  )
}
