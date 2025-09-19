// Pricing calculation service for solar quotes

export interface PricingInput {
  monthlyConsumptionKwh: number
  downPayment: number
}

export interface Offer {
  termYears: number
  apr: number
  principalUsed: number
  monthlyPayment: number
}

export interface PricingResult {
  systemSizeKw: number
  systemPrice: number
  principalUsed: number
  riskBand: 'A' | 'B' | 'C'
  offers: {
    '5': Offer
    '10': Offer
    '15': Offer
  }
}

// Base system pricing (per kW)
const BASE_PRICE_PER_KW = 1200

// Risk band APR rates
const RISK_BAND_APR: Record<string, number> = {
  'A': 0.069, // 6.9% APR
  'B': 0.089, // 8.9% APR
  'C': 0.119, // 11.9% APR
}

export function calculateSystemSize(monthlyConsumptionKwh: number): number {
  // Rough calculation: 1 kW produces ~120 kWh per month
  const systemSizeKw = monthlyConsumptionKwh / 120
  return Math.round(systemSizeKw * 10) / 10 // Round to 1 decimal place
}

export function calculateSystemPrice(systemSizeKw: number): number {
  return Math.round(systemSizeKw * BASE_PRICE_PER_KW)
}

export function determineRiskBand(monthlyConsumptionKwh: number, systemSizeKw: number): 'A' | 'B' | 'C' {
  // A if monthlyConsumptionKwh ≥ 400 and systemSizeKw ≤ 6
  if (monthlyConsumptionKwh >= 400 && systemSizeKw <= 6) {
    return 'A'
  }
  // B otherwise if monthlyConsumptionKwh ≥ 250
  if (monthlyConsumptionKwh >= 250) {
    return 'B'
  }
  // C otherwise
  return 'C'
}

export function calculateMonthlyPayment(
  principal: number,
  annualRate: number,
  termYears: number
): number {
  if (principal <= 0) return 0
  
  const monthlyRate = annualRate / 12
  const numPayments = termYears * 12
  
  if (monthlyRate === 0) {
    return principal / numPayments
  }
  
  const monthlyPayment = principal * 
    (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) /
    (Math.pow(1 + monthlyRate, numPayments) - 1)
  
  return Math.round(monthlyPayment * 100) / 100
}

export function calculatePricing(input: PricingInput): PricingResult {
  const systemSizeKw = calculateSystemSize(input.monthlyConsumptionKwh)
  const systemPrice = calculateSystemPrice(systemSizeKw)
  const principalUsed = Math.max(0, systemPrice - input.downPayment)
  const riskBand = determineRiskBand(input.monthlyConsumptionKwh, systemSizeKw)
  
  const apr = RISK_BAND_APR[riskBand]
  
  const offers = {
    '5': calculateOffer(principalUsed, apr, 5),
    '10': calculateOffer(principalUsed, apr, 10),
    '15': calculateOffer(principalUsed, apr, 15),
  }
  
  return {
    systemSizeKw,
    systemPrice,
    principalUsed,
    riskBand,
    offers
  }
}

function calculateOffer(principalUsed: number, apr: number, termYears: number): Offer {
  const monthlyPayment = calculateMonthlyPayment(principalUsed, apr, termYears)
  
  return {
    termYears,
    apr: Math.round(apr * 10000) / 100, // Convert to percentage with 2 decimal places
    principalUsed,
    monthlyPayment: Math.round(monthlyPayment * 100) / 100
  }
}
