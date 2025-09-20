import { describe, it, expect } from 'vitest'
import {
  calculateSystemSize,
  calculateSystemPrice,
  determineRiskBand,
  calculateMonthlyPayment,
  calculatePricing,
  type PricingInput,
} from '@/lib/services/pricing'

describe('Pricing Model Unit Tests', () => {
  describe('calculateSystemSize', () => {
    it('should calculate system size correctly for typical consumption', () => {
      expect(calculateSystemSize(600)).toBe(5.0) // 600 / 120 = 5.0
      expect(calculateSystemSize(720)).toBe(6.0) // 720 / 120 = 6.0
      expect(calculateSystemSize(480)).toBe(4.0) // 480 / 120 = 4.0
    })

    it('should handle very small consumption', () => {
      expect(calculateSystemSize(1)).toBe(0.0) // 1 / 120 = 0.008... → 0.0
      expect(calculateSystemSize(12)).toBe(0.1) // 12 / 120 = 0.1
      expect(calculateSystemSize(60)).toBe(0.5) // 60 / 120 = 0.5
    })

    it('should handle very large consumption', () => {
      expect(calculateSystemSize(12000)).toBe(100.0) // 12000 / 120 = 100.0
      expect(calculateSystemSize(24000)).toBe(200.0) // 24000 / 120 = 200.0
      expect(calculateSystemSize(50000)).toBe(416.7) // 50000 / 120 = 416.666... → 416.7
    })

    it('should handle zero consumption', () => {
      expect(calculateSystemSize(0)).toBe(0.0)
    })

    it('should round to 1 decimal place', () => {
      expect(calculateSystemSize(125)).toBe(1.0) // 125 / 120 = 1.041... → 1.0
      expect(calculateSystemSize(133)).toBe(1.1) // 133 / 120 = 1.108... → 1.1
      expect(calculateSystemSize(137)).toBe(1.1) // 137 / 120 = 1.141... → 1.1
      expect(calculateSystemSize(139)).toBe(1.2) // 139 / 120 = 1.158... → 1.2
    })
  })

  describe('calculateSystemPrice', () => {
    it('should calculate system price correctly', () => {
      expect(calculateSystemPrice(5.0)).toBe(6000) // 5.0 * 1200 = 6000
      expect(calculateSystemPrice(6.5)).toBe(7800) // 6.5 * 1200 = 7800
      expect(calculateSystemPrice(10.2)).toBe(12240) // 10.2 * 1200 = 12240
    })

    it('should handle very small system sizes', () => {
      expect(calculateSystemPrice(0.1)).toBe(120) // 0.1 * 1200 = 120
      expect(calculateSystemPrice(0.01)).toBe(12) // 0.01 * 1200 = 12
    })

    it('should handle very large system sizes', () => {
      expect(calculateSystemPrice(100)).toBe(120000) // 100 * 1200 = 120000
      expect(calculateSystemSize(500)).toBe(4.2) // 500 / 120 = 4.17 → 4.2
      expect(calculateSystemPrice(4.2)).toBe(5040) // 4.2 * 1200 = 5040
    })

    it('should handle zero system size', () => {
      expect(calculateSystemPrice(0)).toBe(0)
    })

    it('should round to nearest dollar', () => {
      expect(calculateSystemPrice(5.1234)).toBe(6148) // 5.1234 * 1200 = 6148.08 → 6148
      expect(calculateSystemPrice(3.7891)).toBe(4547) // 3.7891 * 1200 = 4546.92 → 4547
    })
  })

  describe('determineRiskBand', () => {
    describe('Risk Band A (≥400 kWh and ≤6 kW)', () => {
      it('should assign risk band A for qualifying consumption and system size', () => {
        expect(determineRiskBand(400, 3.0)).toBe('A')
        expect(determineRiskBand(500, 4.0)).toBe('A')
        expect(determineRiskBand(600, 5.0)).toBe('A')
        expect(determineRiskBand(720, 6.0)).toBe('A')
        expect(determineRiskBand(1000, 6.0)).toBe('A')
      })

      it('should not assign risk band A if system size exceeds 6 kW', () => {
        expect(determineRiskBand(400, 6.1)).toBe('B')
        expect(determineRiskBand(500, 7.0)).toBe('B')
        expect(determineRiskBand(1000, 10.0)).toBe('B')
      })

      it('should not assign risk band A if consumption is below 400 kWh', () => {
        expect(determineRiskBand(399, 5.0)).toBe('B')
        expect(determineRiskBand(300, 3.0)).toBe('B')
        expect(determineRiskBand(250, 2.0)).toBe('B')
      })
    })

    describe('Risk Band B (≥250 kWh but not qualifying for A)', () => {
      it('should assign risk band B for consumption ≥250 but not qualifying for A', () => {
        expect(determineRiskBand(250, 3.0)).toBe('B')
        expect(determineRiskBand(300, 4.0)).toBe('B')
        expect(determineRiskBand(399, 5.0)).toBe('B')
        expect(determineRiskBand(400, 7.0)).toBe('B') // System too large for A
        expect(determineRiskBand(500, 8.0)).toBe('B') // System too large for A
      })
    })

    describe('Risk Band C (<250 kWh)', () => {
      it('should assign risk band C for low consumption', () => {
        expect(determineRiskBand(249, 2.0)).toBe('C')
        expect(determineRiskBand(200, 1.5)).toBe('C')
        expect(determineRiskBand(100, 1.0)).toBe('C')
        expect(determineRiskBand(50, 0.5)).toBe('C')
        expect(determineRiskBand(1, 0.1)).toBe('C')
        expect(determineRiskBand(0, 0)).toBe('C')
      })
    })

    describe('Edge cases', () => {
      it('should handle boundary values correctly', () => {
        // Exact boundary for consumption
        expect(determineRiskBand(250, 3.0)).toBe('B')
        expect(determineRiskBand(400, 3.0)).toBe('A')
        
        // Exact boundary for system size
        expect(determineRiskBand(400, 6.0)).toBe('A')
        expect(determineRiskBand(400, 6.1)).toBe('B')
      })
    })
  })

  describe('calculateMonthlyPayment', () => {
    describe('Standard amortization calculations', () => {
      it('should calculate monthly payment correctly for typical scenarios', () => {
        // $10,000 at 6.9% APR for 10 years
        const payment1 = calculateMonthlyPayment(10000, 0.069, 10)
        expect(payment1).toBe(115.59) // Expected: ~$115.59
        
        // $20,000 at 8.9% APR for 15 years
        const payment2 = calculateMonthlyPayment(20000, 0.089, 15)
        expect(payment2).toBe(201.67) // Expected: ~$201.67
        
        // $5,000 at 11.9% APR for 5 years
        const payment3 = calculateMonthlyPayment(5000, 0.119, 5)
        expect(payment3).toBe(110.97) // Expected: ~$110.97
      })

      it('should handle different term lengths', () => {
        const principal = 15000
        const apr = 0.089
        
        const payment5yr = calculateMonthlyPayment(principal, apr, 5)
        const payment10yr = calculateMonthlyPayment(principal, apr, 10)
        const payment15yr = calculateMonthlyPayment(principal, apr, 15)
        
        // Longer terms should have lower monthly payments
        expect(payment5yr).toBeGreaterThan(payment10yr)
        expect(payment10yr).toBeGreaterThan(payment15yr)
        
        // Verify specific values
        expect(payment5yr).toBe(310.65)
        expect(payment10yr).toBe(189.20)
        expect(payment15yr).toBe(151.25)
      })

      it('should handle different APR rates', () => {
        const principal = 12000
        const term = 10
        
        const paymentA = calculateMonthlyPayment(principal, 0.069, term) // Risk Band A
        const paymentB = calculateMonthlyPayment(principal, 0.089, term) // Risk Band B
        const paymentC = calculateMonthlyPayment(principal, 0.119, term) // Risk Band C
        
        // Higher rates should have higher monthly payments
        expect(paymentA).toBeLessThan(paymentB)
        expect(paymentB).toBeLessThan(paymentC)
        
        // Verify specific values
        expect(paymentA).toBe(138.71)
        expect(paymentB).toBe(151.36)
        expect(paymentC).toBe(171.47)
      })
    })

    describe('Edge cases', () => {
      it('should handle zero principal', () => {
        expect(calculateMonthlyPayment(0, 0.069, 10)).toBe(0)
        expect(calculateMonthlyPayment(0, 0.089, 15)).toBe(0)
        expect(calculateMonthlyPayment(0, 0.119, 5)).toBe(0)
      })

      it('should handle negative principal', () => {
        expect(calculateMonthlyPayment(-1000, 0.069, 10)).toBe(0)
        expect(calculateMonthlyPayment(-5000, 0.089, 15)).toBe(0)
      })

      it('should handle zero interest rate', () => {
        // With 0% interest, payment should be principal / number of payments
        expect(calculateMonthlyPayment(12000, 0, 10)).toBe(100) // 12000 / (10 * 12) = 100
        expect(calculateMonthlyPayment(18000, 0, 15)).toBe(100) // 18000 / (15 * 12) = 100
        expect(calculateMonthlyPayment(6000, 0, 5)).toBe(100) // 6000 / (5 * 12) = 100
      })

      it('should handle very small principal amounts', () => {
        const payment = calculateMonthlyPayment(100, 0.069, 10)
        expect(payment).toBe(1.16) // Very small payment
      })

      it('should handle very large principal amounts', () => {
        const payment = calculateMonthlyPayment(1000000, 0.069, 10)
        expect(payment).toBe(11559.37) // Large payment
      })

      it('should handle very high interest rates', () => {
        const payment = calculateMonthlyPayment(10000, 0.25, 10) // 25% APR
        expect(payment).toBe(227.49)
      })

      it('should round to 2 decimal places', () => {
        const payment = calculateMonthlyPayment(10001, 0.06923, 10)
        expect(payment.toString()).toMatch(/^\d+\.\d{2}$/) // Should have exactly 2 decimal places
      })
    })
  })

  describe('calculatePricing - Integration Tests', () => {
    describe('Standard scenarios', () => {
      it('should calculate complete pricing for typical input', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 600,
          downPayment: 2000
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(5.0)
        expect(result.systemPrice).toBe(6000)
        expect(result.principalUsed).toBe(4000) // 6000 - 2000
        expect(result.riskBand).toBe('A')
        
        // Verify all offers are present with correct APR
        expect(result.offers['5'].apr).toBe(6.9)
        expect(result.offers['10'].apr).toBe(6.9)
        expect(result.offers['15'].apr).toBe(6.9)
        
        // Verify monthly payments are calculated
        expect(result.offers['5'].monthlyPayment).toBe(79.02)
        expect(result.offers['10'].monthlyPayment).toBe(46.24)
        expect(result.offers['15'].monthlyPayment).toBe(35.73)
      })

      it('should handle Risk Band B scenario', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 300, // Below 400, so Risk Band B
          downPayment: 1000
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(2.5)
        expect(result.systemPrice).toBe(3000)
        expect(result.principalUsed).toBe(2000) // 3000 - 1000
        expect(result.riskBand).toBe('B')
        
        // Verify Risk Band B APR (8.9%)
        expect(result.offers['5'].apr).toBe(8.9)
        expect(result.offers['10'].apr).toBe(8.9)
        expect(result.offers['15'].apr).toBe(8.9)
      })

      it('should handle Risk Band C scenario', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 200, // Below 250, so Risk Band C
          downPayment: 500
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(1.7)
        expect(result.systemPrice).toBe(2040)
        expect(result.principalUsed).toBe(1540) // 2040 - 500
        expect(result.riskBand).toBe('C')
        
        // Verify Risk Band C APR (11.9%)
        expect(result.offers['5'].apr).toBe(11.9)
        expect(result.offers['10'].apr).toBe(11.9)
        expect(result.offers['15'].apr).toBe(11.9)
      })
    })

    describe('Edge case: Zero down payment', () => {
      it('should handle zero down payment correctly', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 480,
          downPayment: 0 // Zero down payment
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(4.0)
        expect(result.systemPrice).toBe(4800)
        expect(result.principalUsed).toBe(4800) // Full system price financed
        expect(result.riskBand).toBe('A') // 480 ≥ 400 and 4.0 ≤ 6
        
        // Verify payments are calculated on full principal
        expect(result.offers['5'].principalUsed).toBe(4800)
        expect(result.offers['10'].principalUsed).toBe(4800)
        expect(result.offers['15'].principalUsed).toBe(4800)
        
        expect(result.offers['5'].monthlyPayment).toBe(94.82)
        expect(result.offers['10'].monthlyPayment).toBe(55.48)
        expect(result.offers['15'].monthlyPayment).toBe(42.88)
      })

      it('should handle zero down payment with large system', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 2400, // Large consumption
          downPayment: 0
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(20.0)
        expect(result.systemPrice).toBe(24000)
        expect(result.principalUsed).toBe(24000) // Full system price
        expect(result.riskBand).toBe('B') // System size > 6kW
        
        // Risk Band B APR (8.9%)
        expect(result.offers['10'].monthlyPayment).toBe(302.72)
      })
    })

    describe('Edge case: Down payment exceeds system price', () => {
      it('should handle down payment greater than system price', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 120, // Small system
          downPayment: 5000 // Exceeds system price
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(1.0)
        expect(result.systemPrice).toBe(1200)
        expect(result.principalUsed).toBe(0) // No financing needed
        expect(result.riskBand).toBe('C') // 120 < 250
        
        // All monthly payments should be $0
        expect(result.offers['5'].monthlyPayment).toBe(0)
        expect(result.offers['10'].monthlyPayment).toBe(0)
        expect(result.offers['15'].monthlyPayment).toBe(0)
        
        expect(result.offers['5'].principalUsed).toBe(0)
        expect(result.offers['10'].principalUsed).toBe(0)
        expect(result.offers['15'].principalUsed).toBe(0)
      })

      it('should handle down payment equal to system price', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 240, // 2kW system = $2400
          downPayment: 2400 // Exact system price
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(2.0)
        expect(result.systemPrice).toBe(2400)
        expect(result.principalUsed).toBe(0) // No financing needed
        expect(result.riskBand).toBe('C')
        
        // All payments should be $0
        expect(result.offers['5'].monthlyPayment).toBe(0)
        expect(result.offers['10'].monthlyPayment).toBe(0)
        expect(result.offers['15'].monthlyPayment).toBe(0)
      })
    })

    describe('Edge case: Very small consumption', () => {
      it('should handle minimal consumption', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 1, // Minimal consumption
          downPayment: 0
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(0.0) // Rounds to 0.0
        expect(result.systemPrice).toBe(0)
        expect(result.principalUsed).toBe(0)
        expect(result.riskBand).toBe('C')
        
        // All payments should be $0
        expect(result.offers['5'].monthlyPayment).toBe(0)
        expect(result.offers['10'].monthlyPayment).toBe(0)
        expect(result.offers['15'].monthlyPayment).toBe(0)
      })

      it('should handle small but non-zero consumption', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 60, // 0.5kW system
          downPayment: 100
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(0.5)
        expect(result.systemPrice).toBe(600)
        expect(result.principalUsed).toBe(500) // 600 - 100
        expect(result.riskBand).toBe('C')
        
        // Verify small payments are calculated correctly
        expect(result.offers['5'].monthlyPayment).toBe(11.10)
        expect(result.offers['10'].monthlyPayment).toBe(7.14)
        expect(result.offers['15'].monthlyPayment).toBe(5.97)
      })
    })

    describe('Edge case: Very large consumption', () => {
      it('should handle very large consumption', () => {
        const input: PricingInput = {
          monthlyConsumptionKwh: 12000, // 100kW system
          downPayment: 50000
        }
        
        const result = calculatePricing(input)
        
        expect(result.systemSizeKw).toBe(100.0)
        expect(result.systemPrice).toBe(120000)
        expect(result.principalUsed).toBe(70000) // 120000 - 50000
        expect(result.riskBand).toBe('B') // System size > 6kW
        
        // Verify large payments
        expect(result.offers['10'].monthlyPayment).toBe(882.95)
        expect(result.offers['15'].monthlyPayment).toBe(705.83)
      })
    })

    describe('Boundary conditions for risk bands', () => {
      it('should handle exact boundary between Risk Band A and B (system size)', () => {
        const inputA: PricingInput = {
          monthlyConsumptionKwh: 720, // Exactly 6kW system
          downPayment: 1000
        }
        
        const resultA = calculatePricing(inputA)
        expect(resultA.systemSizeKw).toBe(6.0)
        expect(resultA.riskBand).toBe('A') // 720 ≥ 400 and 6.0 ≤ 6
        
        const inputB: PricingInput = {
          monthlyConsumptionKwh: 732, // 6.1kW system (just over boundary)
          downPayment: 1000
        }
        
        const resultB = calculatePricing(inputB)
        expect(resultB.systemSizeKw).toBe(6.1)
        expect(resultB.riskBand).toBe('B') // System size > 6kW
      })

      it('should handle exact boundary between Risk Band B and C (consumption)', () => {
        const inputB: PricingInput = {
          monthlyConsumptionKwh: 250, // Exactly at boundary
          downPayment: 500
        }
        
        const resultB = calculatePricing(inputB)
        expect(resultB.riskBand).toBe('B') // 250 ≥ 250
        
        const inputC: PricingInput = {
          monthlyConsumptionKwh: 249, // Just below boundary
          downPayment: 500
        }
        
        const resultC = calculatePricing(inputC)
        expect(resultC.riskBand).toBe('C') // 249 < 250
      })
    })
  })
})
