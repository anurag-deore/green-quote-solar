'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, FileText, DollarSign } from 'lucide-react'
import Link from 'next/link'

interface Quote {
  id: string
  fullName: string
  email: string
  address: string
  monthlyConsumptionKwh: number
  systemSizeKw: number
  systemPrice: number
  riskBand: string
  createdAt: string
}

interface QuotesDashboardProps {
  userId: string
}

export default function QuotesDashboard({ userId }: QuotesDashboardProps) {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchQuotes = async () => {
      try {
        const response = await fetch('/api/quotes')
        if (response.ok) {
          const data = await response.json()
          setQuotes(data.quotes || [])
        }
      } catch (error) {
        console.error('Failed to fetch quotes:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchQuotes()
  }, [userId])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading your quotes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-primary" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Quotes</p>
              <p className="text-2xl font-bold text-foreground">{quotes.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-primary" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Value</p>
              <p className="text-2xl font-bold text-foreground">
                ${quotes.reduce((sum, quote) => sum + quote.systemPrice, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <Plus className="h-8 w-8 text-primary" />
            <div className="ml-4">
              <Link href="/quotes/add">
                <Button className="bg-primary hover:bg-primary/90">
                  New Quote
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quotes List */}
      <div className="bg-card rounded-lg shadow-sm border border-border">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">Recent Quotes</h2>
        </div>
        
        {quotes.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No quotes yet</h3>
            <p className="text-muted-foreground mb-4">
              Get started by creating your first solar quote
            </p>
            <Link href="/quotes/add">
              <Button className="bg-primary hover:bg-primary/90">
                Create Your First Quote
              </Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    System Size
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Risk Band
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-border">
                {quotes.map((quote) => (
                  <tr key={quote.id} className="hover:bg-muted cursor-pointer" onClick={() => window.location.href = `/quotes/${quote.id}`}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {quote.address}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {quote.systemSizeKw} kW
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      ${quote.systemPrice.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        quote.riskBand === 'A' ? 'bg-primary/10 text-primary' :
                        quote.riskBand === 'B' ? 'bg-chart-2/10 text-chart-2' :
                        quote.riskBand === 'C' ? 'bg-chart-4/10 text-chart-4' :
                        'bg-destructive/10 text-destructive'
                      }`}>
                        Band {quote.riskBand}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                      {new Date(quote.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
