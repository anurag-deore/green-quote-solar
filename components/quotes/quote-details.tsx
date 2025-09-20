'use client'

import {
  ArrowLeft,
  MapPin,
  Zap,
  DollarSign,
  Calendar,
  CreditCard,
} from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import type { QuoteDetailsProps } from '@/lib/types'
import { Offer } from '@/lib/services/pricing'

export default function QuoteDetails({ quote }: QuoteDetailsProps) {
  const offers = quote.offers as Record<
    string,
    {
      termYears: number
      apr: number
      principalUsed: number
      monthlyPayment: number
    }
  >

  // Debug logging
  console.log('Quote offers:', offers)
  console.log('Quote data:', quote)

  // Ensure offers is properly parsed
  const parsedOffers: Offer[] =
    typeof quote.offers === 'string' ? JSON.parse(quote.offers) : quote.offers

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)
  }

  const formatPercentage = (rate: number) => {
    return `${rate.toFixed(2)}%`
  }

  return (
    <div className='mx-auto max-w-4xl space-y-6'>
      {/* Header */}
      <div className='flex items-center justify-between'>
        <div className='flex items-center space-x-4'>
          <Link href='/quotes'>
            <Button variant='outline' size='sm'>
              <ArrowLeft className='mr-2 h-4 w-4' />
              Back to Quotes
            </Button>
          </Link>
          <div>
            <h1 className='text-foreground text-3xl font-bold'>
              Solar Quote Details
            </h1>
            <p className='text-muted-foreground'>
              Created on {new Date(quote.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className='flex items-center space-x-2'>
          <span
            className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${
              quote.riskBand === 'A'
                ? 'bg-primary/10 text-primary'
                : quote.riskBand === 'B'
                  ? 'bg-chart-2/10 text-chart-2'
                  : quote.riskBand === 'C'
                    ? 'bg-chart-4/10 text-chart-4'
                    : 'bg-destructive/10 text-destructive'
            }`}
          >
            Risk Band {quote.riskBand}
          </span>
        </div>
      </div>

      {/* Quote Summary */}
      <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
        <h2 className='text-foreground mb-4 text-xl font-semibold'>
          Quote Summary
        </h2>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4'>
          <div className='flex items-center space-x-3'>
            <MapPin className='text-chart-2 h-8 w-8' />
            <div>
              <p className='text-muted-foreground text-sm'>Address</p>
              <p className='text-foreground font-semibold'>{quote.address}</p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <Zap className='text-chart-4 h-8 w-8' />
            <div>
              <p className='text-muted-foreground text-sm'>System Size</p>
              <p className='text-foreground font-semibold'>
                {quote.systemSizeKw} kW
              </p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <DollarSign className='text-primary h-8 w-8' />
            <div>
              <p className='text-muted-foreground text-sm'>System Price</p>
              <p className='text-foreground font-semibold'>
                {formatCurrency(quote.systemPrice)}
              </p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <CreditCard className='h-8 w-8 text-purple-600' />
            <div>
              <p className='text-muted-foreground text-sm'>Down Payment</p>
              <p className='text-foreground font-semibold'>
                {formatCurrency(quote.downPayment)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Information */}
      <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
        <h2 className='text-foreground mb-4 text-xl font-semibold'>
          Customer Information
        </h2>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
          <div>
            <p className='text-muted-foreground text-sm'>Full Name</p>
            <p className='text-foreground font-semibold'>{quote.fullName}</p>
          </div>
          <div>
            <p className='text-muted-foreground text-sm'>Email</p>
            <p className='text-foreground font-semibold'>{quote.email}</p>
          </div>
          <div>
            <p className='text-muted-foreground text-sm'>
              Monthly Energy Usage
            </p>
            <p className='text-foreground font-semibold'>
              {quote.monthlyConsumptionKwh} kWh
            </p>
          </div>
          <div>
            <p className='text-muted-foreground text-sm'>Amount Financed</p>
            <p className='text-foreground font-semibold'>
              {formatCurrency(quote.principalUsed)}
            </p>
          </div>
        </div>
      </div>

      {/* Financing Options */}
      <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
        <h2 className='text-foreground mb-6 text-xl font-semibold'>
          Financing Options
        </h2>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
          {Object.entries(parsedOffers).map(([term, offer]) => (
            <div
              key={term}
              className={`rounded-lg border-2 p-6 transition-colors ${
                term === '10'
                  ? 'border-primary bg-primary/10'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className='mb-4 text-center'>
                <h3 className='text-foreground text-2xl font-bold'>
                  {offer.termYears} Years
                </h3>
                {term === '10' && (
                  <span className='bg-primary mt-1 inline-block rounded-full px-2 py-1 text-xs text-white'>
                    Most Popular
                  </span>
                )}
              </div>

              <div className='space-y-3'>
                <div className='text-center'>
                  <p className='text-primary text-3xl font-bold'>
                    {formatCurrency(offer.monthlyPayment)}
                  </p>
                  <p className='text-muted-foreground text-sm'>per month</p>
                </div>

                <div className='border-border space-y-2 border-t pt-3'>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>APR</span>
                    <span className='text-foreground text-sm font-semibold'>
                      {formatPercentage(offer.apr)}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>
                      Principal
                    </span>
                    <span className='text-foreground text-sm font-semibold'>
                      {formatCurrency(offer.principalUsed)}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>
                      Total Cost
                    </span>
                    <span className='text-foreground text-sm font-semibold'>
                      {formatCurrency(
                        offer.monthlyPayment * offer.termYears * 12
                      )}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span className='text-muted-foreground text-sm'>
                      Total Interest
                    </span>
                    <span className='text-foreground text-sm font-semibold'>
                      {formatCurrency(
                        offer.monthlyPayment * offer.termYears * 12 -
                          offer.principalUsed
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                className={`mt-4 w-full ${
                  term === '10'
                    ? 'bg-primary hover:bg-primary/90'
                    : 'bg-muted hover:bg-muted/80'
                }`}
              >
                Select {offer.termYears}-Year Plan
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Savings Projection */}
      <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
        <h2 className='text-foreground mb-4 text-xl font-semibold'>
          Estimated Savings
        </h2>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
          <div className='text-center'>
            <p className='text-primary text-2xl font-bold'>
              ${Math.round(quote.monthlyConsumptionKwh * 0.12).toLocaleString()}
            </p>
            <p className='text-muted-foreground text-sm'>
              Monthly Electric Bill Savings
            </p>
          </div>
          <div className='text-center'>
            <p className='text-primary text-2xl font-bold'>
              $
              {Math.round(
                quote.monthlyConsumptionKwh * 0.12 * 12
              ).toLocaleString()}
            </p>
            <p className='text-muted-foreground text-sm'>Annual Savings</p>
          </div>
          <div className='text-center'>
            <p className='text-primary text-2xl font-bold'>
              $
              {Math.round(
                quote.monthlyConsumptionKwh * 0.12 * 12 * 25
              ).toLocaleString()}
            </p>
            <p className='text-muted-foreground text-sm'>25-Year Savings</p>
          </div>
        </div>
      </div>
    </div>
  )
}
