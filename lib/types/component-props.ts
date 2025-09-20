import type { Session } from 'next-auth'
import type { Quote } from './quote'

// Dashboard Components
export interface DashboardSidebarProps {
  session: Session
}

export interface DashboardHeaderProps {
  session: Session
}

// Quote Components
export interface QuoteDetailsProps {
  quote: Quote
}

export interface QuotesDashboardProps {
  userId: string
}

// Admin Components
export interface AdminQuoteDetailsProps {
  quote: Quote
}

export interface AdminQuotesDashboardProps {
  quotes: Quote[]
}

// Page Props
export interface QuoteDetailPageProps {
  params: Promise<{
    id: string
  }>
}

export interface AdminQuoteDetailPageProps {
  params: Promise<{
    id: string
  }>
}

// Provider Props
export interface AuthProviderProps {
  children: React.ReactNode
}
