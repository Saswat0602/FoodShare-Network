'use client';

import { useState, useCallback } from 'react';

export interface ModalState<T = unknown> {
  isOpen: boolean;
  data?: T;
}

export interface UseModalReturn<T = unknown> {
  isOpen: boolean;
  data?: T;
  open: (data?: T) => void;
  close: () => void;
  toggle: () => void;
}

export function useModal<T = unknown>(initialState: boolean = false): UseModalReturn<T> {
  const [modal, setModal] = useState<ModalState<T>>({
    isOpen: initialState,
    data: undefined
  });

  const open = useCallback((data?: T) => {
    setModal({ isOpen: true, data });
  }, []);

  const close = useCallback(() => {
    setModal({ isOpen: false, data: undefined });
  }, []);

  const toggle = useCallback(() => {
    setModal(prev => ({ 
      isOpen: !prev.isOpen, 
      data: !prev.isOpen ? undefined : prev.data 
    }));
  }, []);

  return {
    isOpen: modal.isOpen,
    data: modal.data,
    open,
    close,
    toggle
  };
}

export default useModal;
