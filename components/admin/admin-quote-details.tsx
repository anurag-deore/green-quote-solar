'use client'

import {
  ArrowLeft,
  Calendar,
  CreditCard,
  DollarSign,
  Mail,
  MapPin,
  User,
  Zap,
} from 'lucide-react'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { Offer } from '@/lib/services/pricing'
import type { AdminQuoteDetailsProps } from '@/lib/types'

export default function AdminQuoteDetails({ quote }: AdminQuoteDetailsProps) {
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
      <div className='flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0'>
        <div className='flex flex-col space-y-4 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4'>
          <Link href='/admin/quotes'>
            <Button variant='outline' size='sm'>
              <ArrowLeft className='mr-2 h-4 w-4' />
              Back to All Quotes
            </Button>
          </Link>
          <div>
            <h1 className='text-foreground text-2xl font-bold sm:text-3xl'>
              Quote Details (Admin View)
            </h1>
            <p className='text-muted-foreground text-sm sm:text-base'>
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

      {/* Customer Information - Admin Priority */}
      <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
        <h2 className='text-foreground mb-4 text-lg font-semibold sm:text-xl'>
          Customer Information
        </h2>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6'>
          <div className='flex items-center space-x-3'>
            <User className='text-chart-2 h-5 w-5' />
            <div>
              <p className='text-muted-foreground text-sm'>Customer Name</p>
              <p className='text-foreground text-sm font-semibold sm:text-base'>
                {quote.user?.fullName}
              </p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <Mail className='text-primary h-5 w-5' />
            <div>
              <p className='text-muted-foreground text-sm'>Email Address</p>
              <p className='text-foreground text-sm font-semibold sm:text-base'>
                {quote.user?.email}
              </p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <MapPin className='text-destructive h-5 w-5' />
            <div>
              <p className='text-muted-foreground text-sm'>Property Address</p>
              <p className='text-foreground text-sm font-semibold sm:text-base'>
                {quote.address}
              </p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <Calendar className='h-5 w-5 text-purple-600' />
            <div>
              <p className='text-muted-foreground text-sm'>Quote Date</p>
              <p className='text-foreground text-sm font-semibold sm:text-base'>
                {new Date(quote.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* System Summary */}
      <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
        <h2 className='text-foreground mb-4 text-lg font-semibold sm:text-xl'>
          System Summary
        </h2>
        <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4'>
          <div className='flex items-center space-x-3'>
            <Zap className='text-chart-4 h-6 w-6 sm:h-8 sm:w-8' />
            <div>
              <p className='text-muted-foreground text-sm'>Monthly Usage</p>
              <p className='text-foreground text-sm font-semibold sm:text-base'>
                {quote.monthlyConsumptionKwh} kWh
              </p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <Zap className='text-chart-2 h-6 w-6 sm:h-8 sm:w-8' />
            <div>
              <p className='text-muted-foreground text-sm'>System Size</p>
              <p className='text-foreground text-sm font-semibold sm:text-base'>
                {quote.systemSizeKw} kW
              </p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <DollarSign className='text-primary h-6 w-6 sm:h-8 sm:w-8' />
            <div>
              <p className='text-muted-foreground text-sm'>System Price</p>
              <p className='text-foreground text-sm font-semibold sm:text-base'>
                {formatCurrency(quote.systemPrice)}
              </p>
            </div>
          </div>
          <div className='flex items-center space-x-3'>
            <CreditCard className='h-6 w-6 text-purple-600 sm:h-8 sm:w-8' />
            <div>
              <p className='text-muted-foreground text-sm'>Down Payment</p>
              <p className='text-foreground text-sm font-semibold sm:text-base'>
                {formatCurrency(quote.downPayment)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Financing Options */}
      <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
        <h2 className='text-foreground mb-4 text-lg font-semibold sm:mb-6 sm:text-xl'>
          Financing Options
        </h2>
        <div className='grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3'>
          {Object.entries(parsedOffers).map(([term, offer]) => (
            <div
              key={term}
              className={`rounded-lg border-2 p-4 transition-colors sm:p-6 ${
                term === '10' ? 'border-primary bg-primary/10' : 'border-border'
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
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
