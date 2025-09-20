import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db/prisma'
import type { HealthCheckResponse } from '@/lib/types'

export async function GET() {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`
    
    const response: HealthCheckResponse = {
      status: 'healthy',
      database: 'connected',
      timestamp: new Date().toISOString()
    }
    return NextResponse.json(response)
  } catch (error) {
    const response: HealthCheckResponse = {
      status: 'unhealthy',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    }
    return NextResponse.json(response, { status: 503 })
  }
}
