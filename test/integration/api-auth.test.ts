import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { POST as registerUser } from '@/app/api/auth/register/route'
import { prisma } from '@/lib/db/prisma'
import bcrypt from 'bcryptjs'

describe('API Integration Tests - Authentication', () => {
  const createUniqueEmail = () => `john.${Date.now()}@example.com`

  const validRegistrationData = {
    fullName: 'John Doe',
    email: createUniqueEmail(),
    password: 'securePassword123',
    confirmPassword: 'securePassword123',
  }

  beforeEach(async () => {
    await prisma.user.deleteMany({})
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  describe('POST /api/auth/register - User Registration', () => {
    it('should successfully register a new user (Happy Path)', async () => {
      const email = createUniqueEmail()
      const request = new NextRequest(
        'http://localhost:3000/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({ ...validRegistrationData, email }),
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )

      const response = await registerUser(request)
      const responseData = await response.json()

      expect(response.status).toBe(201)
      expect(responseData.message).toBe('User created successfully')
      expect(responseData.user.fullName).toBe(validRegistrationData.fullName)

      const dbUser = await prisma.user.findUnique({
        where: { email },
      })
      expect(dbUser).toBeTruthy()

      const isPasswordValid = await bcrypt.compare(
        validRegistrationData.password,
        dbUser?.passwordHash || ''
      )
      expect(isPasswordValid).toBe(true)
    })

    it('should prevent duplicate email registration', async () => {
      const email = createUniqueEmail()
      await prisma.user.create({
        data: {
          fullName: 'Existing User',
          email: email,
          passwordHash: await bcrypt.hash('password123', 12),
        },
      })

      const request = new NextRequest(
        'http://localhost:3000/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify({ ...validRegistrationData, email }),
        }
      )

      const response = await registerUser(request)
      const responseData = await response.json()

      expect(response.status).toBe(400)
      expect(responseData.error.message).toBe(
        'User with this email already exists'
      )
    })

    it('should validate required fields', async () => {
      const invalidData = {
        fullName: '',
        email: 'invalid-email',
        password: '123',
        confirmPassword: '456',
      }

      const request = new NextRequest(
        'http://localhost:3000/api/auth/register',
        {
          method: 'POST',
          body: JSON.stringify(invalidData),
        }
      )

      const response = await registerUser(request)
      const responseData = await response.json()

      expect(response.status).toBe(400)
      expect(responseData.error.message).toBe('Invalid input data')
    })
  })
})
