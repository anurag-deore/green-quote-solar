import { JsonValue } from '@prisma/client/runtime/library'

export interface Quote {
  id: string
  fullName: string
  email: string
  address: string
  monthlyConsumptionKwh: number
  systemSizeKw: number
  downPayment: number
  systemPrice: number
  principalUsed: number
  riskBand: string
  offers: JsonValue
  createdAt: string | Date
  user?: {
    fullName: string
    email: string
  }
}

export interface QuoteFormData {
  fullName: string
  email: string
  address: string
  monthlyConsumptionKwh: number
  systemSizeKw: number
  downPayment: number
}
