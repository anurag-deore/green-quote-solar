'use client'

import { SessionProvider } from 'next-auth/react'
import type { AuthProviderProps } from '@/lib/types'

export default function AuthProvider({ children }: AuthProviderProps) {
  return <SessionProvider>{children}</SessionProvider>
}
