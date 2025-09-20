import type { Quote } from './quote'

// API Response Types
export interface ApiResponse<T = unknown> {
  data?: T
  error?: {
    message: string
    details?: string
  }
}

// Quote API Types
export interface QuoteListResponse {
  quotes: Quote[]
}

export interface QuoteCreateResponse {
  quote: Quote
}

// Auth API Types
export interface RegisterResponse {
  message: string
  user: {
    id: string
    fullName: string
    email: string
    isAdmin: boolean
    createdAt: Date
  }
}

export interface LoginResponse {
  user: {
    id: string
    fullName: string
    email: string
    role: string
  }
}

// Health Check API Types
export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy'
  database: 'connected' | 'disconnected'
  timestamp: string
  error?: string
}

// Error Response Types
export interface ErrorResponse {
  error: {
    message: string
    details?: string
  }
}

// Request Types
export interface CreateQuoteRequest {
  fullName: string
  email: string
  address: string
  monthlyConsumptionKwh: number
  downPayment: number
}

export interface RegisterRequest {
  fullName: string
  email: string
  password: string
  confirmPassword: string
}

export interface LoginRequest {
  email: string
  password: string
}
