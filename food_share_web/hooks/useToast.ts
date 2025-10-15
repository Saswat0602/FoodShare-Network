"use client"

import { toast } from "sonner"

export const useToast = () => {
  const success = (message: string, description?: string) => {
    return toast.success(message, {
      description,
      duration: 5000,
    })
  }

  const error = (message: string, description?: string) => {
    return toast.error(message, {
      description,
      duration: 5000,
    })
  }

  const warning = (message: string, description?: string) => {
    return toast.warning(message, {
      description,
      duration: 5000,
    })
  }

  const info = (message: string, description?: string) => {
    return toast.info(message, {
      description,
      duration: 5000,
    })
  }

  const showToast = (message: string, options?: { 
    type?: 'success' | 'error' | 'warning' | 'info'
    description?: string
    duration?: number
  }) => {
    const { type = 'info', description, duration = 5000 } = options || {}
    
    switch (type) {
      case 'success':
        return success(message, description)
      case 'error':
        return error(message, description)
      case 'warning':
        return warning(message, description)
      case 'info':
      default:
        return info(message, description)
    }
  }

  const dismiss = (toastId?: string | number) => {
    if (toastId) {
      toast.dismiss(toastId)
    } else {
      toast.dismiss()
    }
  }

  return {
    success,
    error,
    warning,
    info,
    showToast,
    dismiss,
  }
}