import { PrismaClient } from '@prisma/client'

// Create a separate Prisma client for testing
export const testPrisma = new PrismaClient({
  datasources: {
    db: {
      url:
        process.env.DATABASE_URL ||
        'postgresql://test:test@localhost:5432/green_quote_test',
    },
  },
})

export async function setupTestDatabase() {
  try {
    // Clean up any existing test data
    await testPrisma.quote.deleteMany()
    await testPrisma.user.deleteMany()
  } catch (error) {
    console.warn('Warning: Could not clean test database:', error)
  }
}

export async function teardownTestDatabase() {
  try {
    // Clean up test data
    await testPrisma.quote.deleteMany()
    await testPrisma.user.deleteMany()
  } catch (error) {
    console.warn('Warning: Could not clean test database:', error)
  } finally {
    // Close the connection
    await testPrisma.$disconnect()
  }
}

export async function isTestDatabaseAvailable(): Promise<boolean> {
  try {
    await testPrisma.$connect()
    await testPrisma.$disconnect()
    return true
  } catch (error) {
    console.warn('Warning: Could not connect to test database:', error)
    return false
  }
}
