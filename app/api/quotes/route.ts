import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db/prisma'
import { quoteSchema } from '@/lib/validations/quote'
import { calculatePricing } from '@/lib/services/pricing'
import { 
  logError,
  logSecurityEvent 
} from '@/lib/utils/logger'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      logSecurityEvent('unauthorized_access_attempt', {
        method: 'GET',
        url: request.url,
        ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip')
      })
      
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const quotes = await prisma.quote.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ quotes })
  } catch (error) {
    logError(error as Error, 'Failed to fetch quotes')
    return NextResponse.json(
      { error: 'Failed to fetch quotes' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      logSecurityEvent('unauthorized_access_attempt', {
        method: 'POST',
        url: request.url,
        ip: request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip')
      })
      
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()

    // Validate input with Zod
    const validatedData = quoteSchema.parse(body)

    // Calculate pricing and offers (risk band is determined internally)
    const pricingResult = calculatePricing({
      monthlyConsumptionKwh: validatedData.monthlyConsumptionKwh,
      downPayment: validatedData.downPayment,
    })

    // Validate that there's a principal amount to finance
    if (pricingResult.principalUsed <= 0) {
      return NextResponse.json(
        { 
          error: 'Down payment exceeds system price', 
          details: `System price is $${pricingResult.systemPrice.toLocaleString()}, but down payment is $${validatedData.downPayment.toLocaleString()}. Please reduce your down payment or increase energy consumption.`
        },
        { status: 400 }
      )
    }

    const quote = await prisma.quote.create({
      data: {
        userId: session.user.id,
        fullName: validatedData.fullName,
        email: validatedData.email,
        address: validatedData.address,
        monthlyConsumptionKwh: validatedData.monthlyConsumptionKwh,
        systemSizeKw: pricingResult.systemSizeKw,
        downPayment: validatedData.downPayment,
        systemPrice: pricingResult.systemPrice,
        principalUsed: pricingResult.principalUsed,
        riskBand: pricingResult.riskBand,
        offers: JSON.parse(JSON.stringify(pricingResult.offers))
      }
    })

    return NextResponse.json({ quote }, { status: 201 })
  } catch (error) {
    logError(error as Error, 'Failed to create quote')

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input data', details: error.message },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Failed to create quote' },
      { status: 500 }
    )
  }
}

