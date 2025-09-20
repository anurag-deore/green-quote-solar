import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET as getQuotes, POST as createQuote } from '@/app/api/quotes/route'
import { GET as getAdminQuotes } from '@/app/api/admin/quotes/route'
import { prisma } from '@/lib/db/prisma'
import { getServerSession } from 'next-auth'
import bcrypt from 'bcryptjs'

// Mock next-auth
vi.mock('next-auth', () => ({
  getServerSession: vi.fn(),
}))

// Mock logger to avoid console noise in tests
vi.mock('@/lib/utils/logger', () => ({
  logError: vi.fn(),
  logSecurityEvent: vi.fn(),
}))

describe('API Integration Tests - Quotes', () => {
  const createUniqueEmail = (name: string) =>
    `${name}.${Date.now()}@example.com`

  // Test data
  const testUser = {
    fullName: 'John Doe',
    email: createUniqueEmail('john'),
    role: 'USER',
  }

  const testAdmin = {
    fullName: 'Admin User',
    email: createUniqueEmail('admin'),
    role: 'ADMIN',
  }

  const validQuoteData = {
    fullName: 'Jane Smith',
    email: createUniqueEmail('jane'),
    address: '123 Solar Street, Green City, CA 90210',
    monthlyConsumptionKwh: 600,
    downPayment: 2000,
  }

  beforeEach(async () => {
    // Clean up test data before each test
    await prisma.quote.deleteMany({})
    await prisma.user.deleteMany({})
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('POST /api/quotes - Quote Creation', () => {
    it('should successfully create a quote with valid data (Happy Path)', async () => {
      // Create test user in database
      const createdUser = await prisma.user.create({
        data: {
          fullName: testUser.fullName,
          email: testUser.email,
          passwordHash: await bcrypt.hash('password123', 12),
          isAdmin: false,
        },
      })

      // Mock authenticated session
      vi.mocked(getServerSession).mockResolvedValue({
        user: { ...testUser, id: createdUser.id },
      } as any)

      // Create request
      const request = new NextRequest('http://localhost:3000/api/quotes', {
        method: 'POST',
        body: JSON.stringify(validQuoteData),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      // Execute API call
      const response = await createQuote(request)
      const responseData = await response.json()

      // Assert response status and structure
      expect(response.status).toBe(201)
      expect(responseData).toHaveProperty('quote')
      expect(responseData.quote).toHaveProperty('id')
      expect(responseData.quote.fullName).toBe(validQuoteData.fullName)
      expect(responseData.quote.email).toBe(validQuoteData.email)
      expect(responseData.quote.monthlyConsumptionKwh).toBe(
        validQuoteData.monthlyConsumptionKwh
      )
      expect(responseData.quote.downPayment).toBe(validQuoteData.downPayment)

      // Assert calculated values
      expect(responseData.quote.systemSizeKw).toBe(5.0) // 600 / 120 = 5.0
      expect(responseData.quote.systemPrice).toBe(6000) // 5.0 * 1200 = 6000
      expect(responseData.quote.principalUsed).toBe(4000) // 6000 - 2000 = 4000
      expect(responseData.quote.riskBand).toBe('A') // 600 >= 400 and 5.0 <= 6

      // Assert offers are present
      expect(responseData.quote.offers).toHaveProperty('5')
      expect(responseData.quote.offers).toHaveProperty('10')
      expect(responseData.quote.offers).toHaveProperty('15')

      // Verify database record was created
      const dbQuote = await prisma.quote.findFirst({
        where: { userId: createdUser.id },
      })
      expect(dbQuote).toBeTruthy()
      expect(dbQuote?.fullName).toBe(validQuoteData.fullName)
      expect(dbQuote?.systemSizeKw).toBe(5.0)
    })

    it('should reject quote when down payment exceeds system price', async () => {
      const createdUser = await prisma.user.create({
        data: {
          fullName: testUser.fullName,
          email: testUser.email,
          passwordHash: await bcrypt.hash('password123', 12),
          isAdmin: false,
        },
      })

      vi.mocked(getServerSession).mockResolvedValue({
        user: { ...testUser, id: createdUser.id },
      } as any)

      const excessiveDownPaymentData = {
        ...validQuoteData,
        monthlyConsumptionKwh: 120, // Small system: 1kW = $1200
        downPayment: 5000, // Exceeds system price
      }

      const request = new NextRequest('http://localhost:3000/api/quotes', {
        method: 'POST',
        body: JSON.stringify(excessiveDownPaymentData),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await createQuote(request)
      const responseData = await response.json()

      expect(response.status).toBe(400)
      expect(responseData.error).toBe('Down payment exceeds system price')

      // Verify no database record was created
      const dbQuote = await prisma.quote.findFirst({
        where: { userId: createdUser.id },
      })
      expect(dbQuote).toBeNull()
    })

    it('should return 400 for invalid input data (Validation)', async () => {
      vi.mocked(getServerSession).mockResolvedValue({
        user: testUser,
      } as any)

      const invalidData = {
        fullName: 'J', // Too short
        email: 'invalid-email',
        address: '123',
        monthlyConsumptionKwh: -100,
        downPayment: 'not-a-number',
      }

      const request = new NextRequest('http://localhost:3000/api/quotes', {
        method: 'POST',
        body: JSON.stringify(invalidData),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await createQuote(request)
      const responseData = await response.json()

      expect(response.status).toBe(400)
      expect(responseData.error.message).toBe('Invalid input data')
    })

    it('should return 401 for unauthenticated requests (Unauthorized Access)', async () => {
      vi.mocked(getServerSession).mockResolvedValue(null)

      const request = new NextRequest('http://localhost:3000/api/quotes', {
        method: 'POST',
        body: JSON.stringify(validQuoteData),
        headers: {
          'Content-Type': 'application/json',
        },
      })

      const response = await createQuote(request)
      const responseData = await response.json()

      expect(response.status).toBe(401)
      expect(responseData.error).toBe('Unauthorized')
    })
  })

  describe('GET /api/quotes - Fetch User Quotes', () => {
    it('should return user quotes for authenticated user', async () => {
      const createdUser = await prisma.user.create({
        data: {
          fullName: testUser.fullName,
          email: testUser.email,
          passwordHash: await bcrypt.hash('password123', 12),
        },
      })

      vi.mocked(getServerSession).mockResolvedValue({
        user: { ...testUser, id: createdUser.id },
      } as any)

      await prisma.quote.create({
        data: {
          userId: createdUser.id,
          fullName: 'Test Quote',
          email: 'test@example.com',
          address: '123 Test St',
          monthlyConsumptionKwh: 500,
          systemSizeKw: 4.2,
          downPayment: 1000,
          systemPrice: 5040,
          principalUsed: 4040,
          riskBand: 'B',
          offers: {},
        },
      })

      const request = new NextRequest('http://localhost:3000/api/quotes', {
        method: 'GET',
      })

      const response = await getQuotes(request)
      const responseData = await response.json()

      expect(response.status).toBe(200)
      expect(responseData.quotes).toHaveLength(1)
      expect(responseData.quotes[0].userId).toBe(createdUser.id)
    })
  })

  describe('GET /api/admin/quotes - Admin Route Authorization', () => {
    it('should allow admin access to all quotes', async () => {
      const createdAdmin = await prisma.user.create({
        data: {
          fullName: testAdmin.fullName,
          email: testAdmin.email,
          passwordHash: await bcrypt.hash('admin123', 12),
          isAdmin: true,
        },
      })

      vi.mocked(getServerSession).mockResolvedValue({
        user: { ...testAdmin, id: createdAdmin.id },
      } as any)

      const request = new NextRequest(
        'http://localhost:3000/api/admin/quotes',
        {
          method: 'GET',
        }
      )

      const response = await getAdminQuotes(request)
      expect(response.status).toBe(200)
    })

    it('should return 403 for regular user trying to access admin route (Forbidden)', async () => {
      const createdUser = await prisma.user.create({
        data: {
          fullName: testUser.fullName,
          email: testUser.email,
          passwordHash: await bcrypt.hash('password123', 12),
          isAdmin: false,
        },
      })

      vi.mocked(getServerSession).mockResolvedValue({
        user: { ...testUser, id: createdUser.id }, // Regular user
      } as any)

      const request = new NextRequest(
        'http://localhost:3000/api/admin/quotes',
        {
          method: 'GET',
        }
      )

      const response = await getAdminQuotes(request)
      const responseData = await response.json()

      expect(response.status).toBe(403)
      expect(responseData.error.message).toBe('Forbidden')
    })
  })
})
