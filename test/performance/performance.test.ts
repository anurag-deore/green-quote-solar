import { describe, it, expect } from 'vitest'
import {
  calculateSystemSize,
  calculateSystemPrice,
  determineRiskBand,
  calculateMonthlyPayment,
  calculatePricing,
  type PricingInput,
} from '@/lib/services/pricing'

describe('Performance Tests', () => {
  describe('Pricing Calculation Performance', () => {
    it('should handle 1000 concurrent pricing calculations within acceptable time limits', async () => {
      // Define test scenarios with varying complexity
      const testScenarios: PricingInput[] = [
        { monthlyConsumptionKwh: 600, downPayment: 2000 },    // Risk Band A
        { monthlyConsumptionKwh: 300, downPayment: 1000 },    // Risk Band B
        { monthlyConsumptionKwh: 200, downPayment: 500 },     // Risk Band C
        { monthlyConsumptionKwh: 1200, downPayment: 5000 },   // Large system
        { monthlyConsumptionKwh: 60, downPayment: 100 },      // Small system
        { monthlyConsumptionKwh: 480, downPayment: 0 },       // Zero down payment
        { monthlyConsumptionKwh: 120, downPayment: 5000 },    // Excessive down payment
        { monthlyConsumptionKwh: 12000, downPayment: 50000 }, // Very large system
      ]

      // Create 1000 calculations by cycling through scenarios
      const calculations = Array(1000).fill(null).map((_, index) => {
        const scenario = testScenarios[index % testScenarios.length]
        return () => calculatePricing(scenario)
      })

      // Measure execution time
      const startTime = performance.now()
      
      // Execute all calculations concurrently
      const results = await Promise.all(calculations.map(calc => calc()))
      
      const endTime = performance.now()
      const executionTime = endTime - startTime

      // Performance assertions
      expect(executionTime).toBeLessThan(5000) // Should complete within 5 seconds
      expect(results).toHaveLength(1000)

      // Verify all calculations completed successfully
      results.forEach((result, index) => {
        const scenario = testScenarios[index % testScenarios.length]
        
        expect(result).toBeDefined()
        expect(result.systemSizeKw).toBeGreaterThanOrEqual(0)
        expect(result.systemPrice).toBeGreaterThanOrEqual(0)
        expect(result.principalUsed).toBeGreaterThanOrEqual(0)
        expect(['A', 'B', 'C']).toContain(result.riskBand)
        expect(result.offers).toBeDefined()
        expect(Object.keys(result.offers)).toEqual(['5', '10', '15'])

        // Verify calculation consistency
        const expectedSystemSize = calculateSystemSize(scenario.monthlyConsumptionKwh)
        const expectedSystemPrice = calculateSystemPrice(expectedSystemSize)
        const expectedRiskBand = determineRiskBand(scenario.monthlyConsumptionKwh, expectedSystemSize)
        
        expect(result.systemSizeKw).toBe(expectedSystemSize)
        expect(result.systemPrice).toBe(expectedSystemPrice)
        expect(result.riskBand).toBe(expectedRiskBand)
      })

      // Log performance metrics
      console.log(`Performance Test Results:`)
      console.log(`- Total calculations: 1000`)
      console.log(`- Execution time: ${executionTime.toFixed(2)}ms`)
      console.log(`- Average time per calculation: ${(executionTime / 1000).toFixed(2)}ms`)
      console.log(`- Calculations per second: ${(1000 / (executionTime / 1000)).toFixed(0)}`)
    })

    it('should maintain consistent performance across different input sizes', () => {
      const testCases = [
        { consumption: 60, description: 'Very small system (0.5kW)' },
        { consumption: 600, description: 'Medium system (5kW)' },
        { consumption: 1200, description: 'Large system (10kW)' },
        { consumption: 12000, description: 'Very large system (100kW)' },
      ]

      const performanceResults = testCases.map(testCase => {
        const iterations = 10000
        const input: PricingInput = {
          monthlyConsumptionKwh: testCase.consumption,
          downPayment: 2000,
        }

        const startTime = performance.now()
        
        for (let i = 0; i < iterations; i++) {
          calculatePricing(input)
        }
        
        const endTime = performance.now()
        const executionTime = endTime - startTime
        const avgTimePerCalculation = executionTime / iterations

        return {
          ...testCase,
          executionTime,
          avgTimePerCalculation,
          calculationsPerSecond: 1000 / avgTimePerCalculation,
        }
      })

      // Performance assertions
      performanceResults.forEach(result => {
        // Each calculation should complete in under 1ms on average
        expect(result.avgTimePerCalculation).toBeLessThan(1)
        
        // Should handle at least 1000 calculations per second
        expect(result.calculationsPerSecond).toBeGreaterThan(1000)
      })

      // Verify performance consistency (no significant degradation for larger systems)
      const smallSystemPerf = performanceResults[0].avgTimePerCalculation
      const largeSystemPerf = performanceResults[3].avgTimePerCalculation
      
      // Large system calculations shouldn't be more than 3x slower than small systems
      expect(largeSystemPerf).toBeLessThan(smallSystemPerf * 3)

      // Log detailed performance metrics
      console.log('\nPerformance by System Size:')
      performanceResults.forEach(result => {
        console.log(`${result.description}:`)
        console.log(`  - Avg time: ${result.avgTimePerCalculation.toFixed(4)}ms`)
        console.log(`  - Throughput: ${result.calculationsPerSecond.toFixed(0)} calc/sec`)
      })
    })

    it('should handle memory efficiently during bulk calculations', () => {
      const initialMemory = process.memoryUsage()
      
      // Perform a large number of calculations
      const iterations = 50000
      const results: any[] = []
      
      for (let i = 0; i < iterations; i++) {
        const input: PricingInput = {
          monthlyConsumptionKwh: 600 + (i % 1000), // Vary input to prevent optimization
          downPayment: 2000 + (i % 500),
        }
        
        const result = calculatePricing(input)
        
        // Only store every 1000th result to check correctness without excessive memory usage
        if (i % 1000 === 0) {
          results.push(result)
        }
      }
      
      const finalMemory = process.memoryUsage()
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed
      const memoryIncreaseKB = memoryIncrease / 1024
      
      // Memory increase should be reasonable (less than 50MB for 50k calculations)
      expect(memoryIncreaseKB).toBeLessThan(50 * 1024)
      
      // Verify calculations are still accurate
      expect(results).toHaveLength(50)
      results.forEach(result => {
        expect(result).toBeDefined()
        expect(result.systemSizeKw).toBeGreaterThan(0)
        expect(result.systemPrice).toBeGreaterThan(0)
        expect(['A', 'B', 'C']).toContain(result.riskBand)
      })

      console.log(`\nMemory Usage Test:`)
      console.log(`- Calculations performed: ${iterations.toLocaleString()}`)
      console.log(`- Memory increase: ${memoryIncreaseKB.toFixed(2)} KB`)
      console.log(`- Memory per calculation: ${(memoryIncreaseKB / iterations * 1024).toFixed(4)} bytes`)
    })

    it('should maintain accuracy under high-frequency calculations', () => {
      // Test that rapid calculations don't introduce floating-point errors or race conditions
      const referenceInput: PricingInput = {
        monthlyConsumptionKwh: 600,
        downPayment: 2000,
      }
      
      // Calculate reference result
      const referenceResult = calculatePricing(referenceInput)
      
      // Perform the same calculation 10,000 times rapidly
      const iterations = 10000
      let inconsistentResults = 0
      
      const startTime = performance.now()
      
      for (let i = 0; i < iterations; i++) {
        const result = calculatePricing(referenceInput)
        
        // Check for any inconsistencies
        if (
          result.systemSizeKw !== referenceResult.systemSizeKw ||
          result.systemPrice !== referenceResult.systemPrice ||
          result.principalUsed !== referenceResult.principalUsed ||
          result.riskBand !== referenceResult.riskBand ||
          result.offers['10'].monthlyPayment !== referenceResult.offers['10'].monthlyPayment
        ) {
          inconsistentResults++
        }
      }
      
      const endTime = performance.now()
      const executionTime = endTime - startTime
      
      // Assertions
      expect(inconsistentResults).toBe(0) // All results should be identical
      expect(executionTime).toBeLessThan(1000) // Should complete within 1 second
      
      console.log(`\nAccuracy Test:`)
      console.log(`- Iterations: ${iterations.toLocaleString()}`)
      console.log(`- Inconsistent results: ${inconsistentResults}`)
      console.log(`- Execution time: ${executionTime.toFixed(2)}ms`)
      console.log(`- Average time per calculation: ${(executionTime / iterations).toFixed(4)}ms`)
    })
  })

  describe('Individual Function Performance', () => {
    it('should benchmark core pricing functions', () => {
      const iterations = 100000
      const testConsumption = 600
      const testSystemSize = 5.0
      const testPrincipal = 4000
      const testApr = 0.069
      const testTerm = 10

      // Benchmark calculateSystemSize
      let startTime = performance.now()
      for (let i = 0; i < iterations; i++) {
        calculateSystemSize(testConsumption)
      }
      let endTime = performance.now()
      const systemSizeTime = endTime - startTime

      // Benchmark calculateSystemPrice
      startTime = performance.now()
      for (let i = 0; i < iterations; i++) {
        calculateSystemPrice(testSystemSize)
      }
      endTime = performance.now()
      const systemPriceTime = endTime - startTime

      // Benchmark determineRiskBand
      startTime = performance.now()
      for (let i = 0; i < iterations; i++) {
        determineRiskBand(testConsumption, testSystemSize)
      }
      endTime = performance.now()
      const riskBandTime = endTime - startTime

      // Benchmark calculateMonthlyPayment
      startTime = performance.now()
      for (let i = 0; i < iterations; i++) {
        calculateMonthlyPayment(testPrincipal, testApr, testTerm)
      }
      endTime = performance.now()
      const monthlyPaymentTime = endTime - startTime

      // Performance assertions (each function should be very fast)
      expect(systemSizeTime / iterations).toBeLessThan(0.001) // < 1 microsecond per call
      expect(systemPriceTime / iterations).toBeLessThan(0.001)
      expect(riskBandTime / iterations).toBeLessThan(0.001)
      expect(monthlyPaymentTime / iterations).toBeLessThan(0.01) // Monthly payment is more complex

      console.log(`\nFunction Performance Benchmarks (${iterations.toLocaleString()} iterations):`)
      console.log(`- calculateSystemSize: ${(systemSizeTime / iterations * 1000).toFixed(4)} μs/call`)
      console.log(`- calculateSystemPrice: ${(systemPriceTime / iterations * 1000).toFixed(4)} μs/call`)
      console.log(`- determineRiskBand: ${(riskBandTime / iterations * 1000).toFixed(4)} μs/call`)
      console.log(`- calculateMonthlyPayment: ${(monthlyPaymentTime / iterations * 1000).toFixed(4)} μs/call`)
    })
  })
})
