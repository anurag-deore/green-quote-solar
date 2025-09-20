import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db/prisma'
import type { QuoteListResponse, ErrorResponse } from '@/lib/types'

export async function GET(_request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      const errorResponse: ErrorResponse = {
        error: { message: 'Unauthorized' },
      }
      return NextResponse.json(errorResponse, { status: 401 })
    }

    // Only admins can access all quotes
    if (session.user.role !== 'ADMIN') {
      const errorResponse: ErrorResponse = { error: { message: 'Forbidden' } }
      return NextResponse.json(errorResponse, { status: 403 })
    }

    const quotes = await prisma.quote.findMany({
      include: {
        user: {
          select: {
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    const response: QuoteListResponse = { quotes }
    return NextResponse.json(response)
  } catch (error) {
    console.error('Failed to fetch all quotes:', error)
    const errorResponse: ErrorResponse = {
      error: { message: 'Failed to fetch quotes' },
    }
    return NextResponse.json(errorResponse, { status: 500 })
  }
}
