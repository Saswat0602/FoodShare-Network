"use client"

import { Provider } from 'react-redux'
import { useEffect } from 'react'
import { store } from '@/redux/store'
import { setTokenGetter } from '@/services/axiosInstance'

export function ReduxProvider({ children }: { children: React.ReactNode }) {
  // Set up token getter for axios instance only once
  useEffect(() => {
    console.log('🔄 Setting up token getter...');
    setTokenGetter(() => {
      const state = store.getState();
      const token = state.auth.token;
      console.log('🔍 Token getter called, token:', token ? `${token.substring(0, 20)}...` : 'null');
      return token;
    });
  }, []);

  return <Provider store={store}>{children}</Provider>
} 