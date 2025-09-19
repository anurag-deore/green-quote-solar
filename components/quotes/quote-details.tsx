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
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Solar Quote Details
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Created on {new Date(quote.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
            quote.riskBand === 'A' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
            quote.riskBand === 'B' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
            quote.riskBand === 'C' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
            'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
          }`}>
            Risk Band {quote.riskBand}
          </span>
        </div>
      </div>

      {/* Quote Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Quote Summary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center space-x-3">
            <MapPin className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Address</p>
              <p className="font-semibold text-gray-900 dark:text-white">{quote.address}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Zap className="h-8 w-8 text-yellow-600" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">System Size</p>
              <p className="font-semibold text-gray-900 dark:text-white">{quote.systemSizeKw} kW</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <DollarSign className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">System Price</p>
              <p className="font-semibold text-gray-900 dark:text-white">{formatCurrency(quote.systemPrice)}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <CreditCard className="h-8 w-8 text-purple-600" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-300">Down Payment</p>
              <p className="font-semibold text-gray-900 dark:text-white">{formatCurrency(quote.downPayment)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Information */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Customer Information
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-300">Full Name</p>
            <p className="font-semibold text-gray-900 dark:text-white">{quote.fullName}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-300">Email</p>
            <p className="font-semibold text-gray-900 dark:text-white">{quote.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-300">Monthly Energy Usage</p>
            <p className="font-semibold text-gray-900 dark:text-white">{quote.monthlyConsumptionKwh} kWh</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-300">Amount Financed</p>
            <p className="font-semibold text-gray-900 dark:text-white">{formatCurrency(quote.principalUsed)}</p>
          </div>
        </div>
      </div>

      {/* Financing Options */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Financing Options
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Object.entries(parsedOffers).map(([term, offer]) => (
            <div
              key={term}
              className={`border-2 rounded-lg p-6 transition-colors ${
                term === '10' 
                  ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                  : 'border-gray-200 dark:border-gray-700 hover:border-green-300'
              }`}
            >
              <div className="text-center mb-4">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {offer.termYears} Years
                </h3>
                {term === '10' && (
                  <span className="inline-block bg-green-500 text-white text-xs px-2 py-1 rounded-full mt-1">
                    Most Popular
                  </span>
                )}
              </div>
              
              <div className="space-y-3">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(offer.monthlyPayment)}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">per month</p>
                </div>
                
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">APR</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatPercentage(offer.apr)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Principal</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(offer.principalUsed)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Total Cost</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(offer.monthlyPayment * offer.termYears * 12)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-300">Total Interest</span>
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency((offer.monthlyPayment * offer.termYears * 12) - offer.principalUsed)}
                    </span>
                  </div>
                </div>
              </div>
              
              <Button 
                className={`w-full mt-4 ${
                  term === '10' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-gray-600 hover:bg-gray-700'
                }`}
              >
                Select {offer.termYears}-Year Plan
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Savings Projection */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Estimated Savings
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              ${Math.round(quote.monthlyConsumptionKwh * 0.12).toLocaleString()}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">Monthly Electric Bill Savings</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              ${Math.round(quote.monthlyConsumptionKwh * 0.12 * 12).toLocaleString()}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">Annual Savings</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              ${Math.round(quote.monthlyConsumptionKwh * 0.12 * 12 * 25).toLocaleString()}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">25-Year Savings</p>
          </div>
        </div>
      </div>
    </div>
  )
}
