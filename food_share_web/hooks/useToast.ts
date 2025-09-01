'use client';

import { useState, useCallback } from 'react';

export interface Toast {
  id: string;
  title?: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info' | 'default' | 'destructive';
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Global state for toasts
let toasts: Toast[] = [];
let listeners: (() => void)[] = [];

const notifyListeners = () => {
  listeners.forEach(listener => listener());
};

export const useToast = () => {
  const [, forceUpdate] = useState({});

  const showToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).substring(2);
    const newToast: Toast = {
      id,
      duration: 5000,
      ...toast,
    };

    toasts = [...toasts, newToast];
    notifyListeners();

    // Auto remove toast after duration
    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        toasts = toasts.filter(t => t.id !== id);
        notifyListeners();
      }, newToast.duration);
    }

    return id;
  }, []);

  const hideToast = useCallback((id: string) => {
    toasts = toasts.filter(toast => toast.id !== id);
    notifyListeners();
  }, []);

  const hideAllToasts = useCallback(() => {
    toasts = [];
    notifyListeners();
  }, []);

  // Convenience methods
  const success = useCallback((message: string, options?: Partial<Toast>) => {
    return showToast({ ...options, message, type: 'success' });
  }, [showToast]);

  const error = useCallback((message: string, options?: Partial<Toast>) => {
    return showToast({ ...options, message, type: 'destructive' });
  }, [showToast]);

  const warning = useCallback((message: string, options?: Partial<Toast>) => {
    return showToast({ ...options, message, type: 'warning' });
  }, [showToast]);

  const info = useCallback((message: string, options?: Partial<Toast>) => {
    return showToast({ ...options, message, type: 'info' });
  }, [showToast]);

  // Subscribe to toast updates
  useState(() => {
    const listener = () => forceUpdate({});
    listeners.push(listener);
    return () => {
      listeners = listeners.filter(l => l !== listener);
    };
  });

  return {
    toasts,
    showToast,
    hideToast,
    hideAllToasts,
    success,
    error,
    warning,
    info,
  };
};
