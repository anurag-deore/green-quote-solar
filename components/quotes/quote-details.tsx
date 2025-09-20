'use client'

import { ArrowLeft, MapPin, Zap, DollarSign, Calendar, CreditCard } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface Quote {
  id: string
  fullName: string
  email: string
  address: string
  monthlyConsumptionKwh: number
  systemSizeKw: number
  downPayment: number
  systemPrice: number
  principalUsed: number
  riskBand: string
  offers: any
  createdAt: string
}

interface QuoteDetailsProps {
  quote: Quote
}

export default function QuoteDetails({ quote }: QuoteDetailsProps) {
  const offers = quote.offers as Record<string, {
    termYears: number
    apr: number
    principalUsed: number
    monthlyPayment: number
  }>

  // Debug logging
  console.log('Quote offers:', offers)
  console.log('Quote data:', quote)
  
  // Ensure offers is properly parsed
  const parsedOffers = typeof quote.offers === 'string' 
    ? JSON.parse(quote.offers) 
    : quote.offers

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
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/quotes">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Quotes
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Solar Quote Details
            </h1>
            <p className="text-muted-foreground">
              Created on {new Date(quote.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
            quote.riskBand === 'A' ? 'bg-primary/10 text-primary' :
            quote.riskBand === 'B' ? 'bg-chart-2/10 text-chart-2' :
            quote.riskBand === 'C' ? 'bg-chart-4/10 text-chart-4' :
            'bg-destructive/10 text-destructive'
          }`}>
            Risk Band {quote.riskBand}
          </span>
        </div>
      </div>

      {/* Quote Summary */}
      <div className="bg-card rounded-lg shadow-sm border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Quote Summary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center space-x-3">
            <MapPin className="h-8 w-8 text-chart-2" />
            <div>
              <p className="text-sm text-muted-foreground">Address</p>
              <p className="font-semibold text-foreground">{quote.address}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Zap className="h-8 w-8 text-chart-4" />
            <div>
              <p className="text-sm text-muted-foreground">System Size</p>
              <p className="font-semibold text-foreground">{quote.systemSizeKw} kW</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <DollarSign className="h-8 w-8 text-primary" />
            <div>
              <p className="text-sm text-muted-foreground">System Price</p>
              <p className="font-semibold text-foreground">{formatCurrency(quote.systemPrice)}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <CreditCard className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-sm text-muted-foreground">Down Payment</p>
              <p className="font-semibold text-foreground">{formatCurrency(quote.downPayment)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Information */}
      <div className="bg-card rounded-lg shadow-sm border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Customer Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-muted-foreground">Full Name</p>
            <p className="font-semibold text-foreground">{quote.fullName}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-semibold text-foreground">{quote.email}</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Monthly Energy Usage</p>
            <p className="font-semibold text-foreground">{quote.monthlyConsumptionKwh} kWh</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Amount Financed</p>
            <p className="font-semibold text-foreground">{formatCurrency(quote.principalUsed)}</p>
          </div>
        </div>
      </div>

      {/* Financing Options */}
      <div className="bg-card rounded-lg shadow-sm border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground mb-6">
          Financing Options
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(parsedOffers).map(([term, offer]) => (
            <div
              key={term}
              className={`border-2 rounded-lg p-6 transition-colors ${
                term === '10' 
                  ? 'border-primary bg-primary/10' 
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <div className="text-center mb-4">
                <h3 className="text-2xl font-bold text-foreground">
                  {offer.termYears} Years
                </h3>
                {term === '10' && (
                  <span className="inline-block bg-primary text-white text-xs px-2 py-1 rounded-full mt-1">
                    Most Popular
                  </span>
                )}
              </div>
              
              <div className="space-y-3">
                <div className="text-center">
                  <p className="text-3xl font-bold text-primary">
                    {formatCurrency(offer.monthlyPayment)}
                  </p>
                  <p className="text-sm text-muted-foreground">per month</p>
                </div>
                
                <div className="border-t border-border pt-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">APR</span>
                    <span className="text-sm font-semibold text-foreground">
                      {formatPercentage(offer.apr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Principal</span>
                    <span className="text-sm font-semibold text-foreground">
                      {formatCurrency(offer.principalUsed)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Cost</span>
                    <span className="text-sm font-semibold text-foreground">
                      {formatCurrency(offer.monthlyPayment * offer.termYears * 12)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Interest</span>
                    <span className="text-sm font-semibold text-foreground">
                      {formatCurrency((offer.monthlyPayment * offer.termYears * 12) - offer.principalUsed)}
                    </span>
                  </div>
                </div>
              </div>
              
              <Button 
                className={`w-full mt-4 ${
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
      <div className="bg-card rounded-lg shadow-sm border border-border p-6">
        <h2 className="text-xl font-semibold text-foreground mb-4">
          Estimated Savings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              ${Math.round(quote.monthlyConsumptionKwh * 0.12).toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">Monthly Electric Bill Savings</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              ${Math.round(quote.monthlyConsumptionKwh * 0.12 * 12).toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">Annual Savings</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-primary">
              ${Math.round(quote.monthlyConsumptionKwh * 0.12 * 12 * 25).toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">25-Year Savings</p>
          </div>
        </div>
      </div>
    </div>
  )
}
