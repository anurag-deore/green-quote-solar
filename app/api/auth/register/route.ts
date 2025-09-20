import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db/prisma'
import { registerSchema } from '@/lib/validations/auth'
import type { RegisterRequest, RegisterResponse, ErrorResponse } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as RegisterRequest
    
    // Validate input with Zod
    const validatedData = registerSchema.parse(body)
    
    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email }
    })
    
    if (existingUser) {
      const errorResponse: ErrorResponse = { error: { message: 'User with this email already exists' } }
      return NextResponse.json(errorResponse, { status: 400 })
    }
    
    // Hash password
    const passwordHash = await bcrypt.hash(validatedData.password, 12)
    
    // Create user
    const user = await prisma.user.create({
      data: {
        fullName: validatedData.fullName,
        email: validatedData.email,
        passwordHash,
        isAdmin: false, // Default to regular user
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        isAdmin: true,
        createdAt: true,
      }
    })
    
    const response: RegisterResponse = {
      message: 'User created successfully',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt
      }
    }
    return NextResponse.json(response, { status: 201 })
    
  } catch (error) {
    console.error('Registration failed:', error)
    
    if (error instanceof Error && error.name === 'ZodError') {
      const errorResponse: ErrorResponse = { 
        error: { 
          message: 'Invalid input data', 
          details: error.message 
        } 
      }
      return NextResponse.json(errorResponse, { status: 400 })
    }
    
    const errorResponse: ErrorResponse = { error: { message: 'Registration failed' } }
    return NextResponse.json(errorResponse, { status: 500 })
  }
}
