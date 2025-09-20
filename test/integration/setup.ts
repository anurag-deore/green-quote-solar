import { beforeAll, afterAll } from 'vitest'
import { prisma } from '../../lib/db/prisma'

// Global test setup for integration tests
beforeAll(async () => {
  // Ensure we're using a test database
  if (!process.env.DATABASE_URL?.includes('test')) {
    throw new Error('Integration tests must use a test database. Set DATABASE_URL to a test database.')
  }

  // Clean up any existing test data
  await cleanupDatabase()
})

afterAll(async () => {
  // Clean up after all tests
  await cleanupDatabase()
  await prisma.$disconnect()
})

async function cleanupDatabase() {
  // Delete in correct order to respect foreign key constraints
  await prisma.quote.deleteMany({})
  await prisma.user.deleteMany({})
}

// Make cleanup function available for individual tests
export { cleanupDatabase }
