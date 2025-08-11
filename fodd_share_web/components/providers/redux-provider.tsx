"use client"

import { Provider } from 'react-redux'
import { useEffect } from 'react'
import { store } from '@/redux/store'
import { setTokenGetter } from '@/services/axiosInstance'

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  // Set up token getter for axios instance only once
  useEffect(() => {
    setTokenGetter(() => {
      const state = store.getState();
      return state.auth.token;
    });
  }, []);

  return <Provider store={store}>{children}</Provider>
} 