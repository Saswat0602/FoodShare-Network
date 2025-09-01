"use client"

import { useToast } from "@/hooks/useToast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastTitle,
} from "@/components/ui/toast"

export function ToastRenderer() {
  const { toasts } = useToast()

  return (
    <>
      {toasts.map(({ id, title, message, type, action }) => (
        <Toast key={id} variant={type === 'error' ? 'destructive' : type}>
          <div className="grid gap-1">
            {title && <ToastTitle>{title}</ToastTitle>}
            <ToastDescription>{message}</ToastDescription>
          </div>
          {action && (
            <div className="flex gap-2">
              <button
                onClick={action.onClick}
                className="text-sm font-medium underline underline-offset-4"
              >
                {action.label}
              </button>
            </div>
          )}
          <ToastClose />
        </Toast>
      ))}
    </>
  )
}
