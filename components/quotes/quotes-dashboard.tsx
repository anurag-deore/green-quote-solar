'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Plus, FileText, DollarSign } from 'lucide-react'
import Link from 'next/link'
import type { Quote, QuotesDashboardProps } from '@/lib/types'
import { toast } from 'sonner'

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
      } catch {
        toast.error('Failed to fetch quotes')
      } finally {
        setLoading(false)
      }
    }

    fetchQuotes()
  }, [userId])

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <div className='mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-green-600'></div>
          <p className='text-muted-foreground mt-4'>Loading your quotes...</p>
        </div>
      </div>
    )
  }

  return (
    <div className='space-y-6'>
      {/* Stats Cards */}
      <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
        <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center'>
            <FileText className='text-primary h-8 w-8' />
            <div className='ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Total Quotes
              </p>
              <p className='text-foreground text-2xl font-bold'>
                {quotes.length}
              </p>
            </div>
          </div>
        </div>

        <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center'>
            <DollarSign className='text-primary h-8 w-8' />
            <div className='ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Total Value
              </p>
              <p className='text-foreground text-2xl font-bold'>
                $
                {quotes
                  .reduce((sum, quote) => sum + quote.systemPrice, 0)
                  .toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center'>
            <Plus className='text-primary h-8 w-8' />
            <div className='ml-4'>
              <Link href='/quotes/add'>
                <Button className='bg-primary hover:bg-primary/90'>
                  New Quote
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Quotes List */}
      <div className='bg-card border-border rounded-lg border shadow-sm'>
        <div className='border-border border-b px-6 py-4'>
          <h2 className='text-foreground text-lg font-semibold'>
            Recent Quotes
          </h2>
        </div>

        {quotes.length === 0 ? (
          <div className='py-12 text-center'>
            <FileText className='text-muted-foreground mx-auto mb-4 h-12 w-12' />
            <h3 className='text-foreground mb-2 text-lg font-medium'>
              No quotes yet
            </h3>
            <p className='text-muted-foreground mb-4'>
              Get started by creating your first solar quote
            </p>
            <Link href='/quotes/add'>
              <Button className='bg-primary hover:bg-primary/90'>
                Create Your First Quote
              </Button>
            </Link>
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='divide-border min-w-full divide-y'>
              <thead className='bg-muted'>
                <tr>
                  <th className='text-muted-foreground px-6 py-3 text-left text-xs font-medium tracking-wider uppercase'>
                    Address
                  </th>
                  <th className='text-muted-foreground px-6 py-3 text-left text-xs font-medium tracking-wider uppercase'>
                    System Size
                  </th>
                  <th className='text-muted-foreground px-6 py-3 text-left text-xs font-medium tracking-wider uppercase'>
                    Price
                  </th>
                  <th className='text-muted-foreground px-6 py-3 text-left text-xs font-medium tracking-wider uppercase'>
                    Risk Band
                  </th>
                  <th className='text-muted-foreground px-6 py-3 text-left text-xs font-medium tracking-wider uppercase'>
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className='bg-card divide-border divide-y'>
                {quotes.map(quote => (
                  <tr
                    key={quote.id}
                    className='hover:bg-muted cursor-pointer'
                    onClick={() =>
                      (window.location.href = `/quotes/${quote.id}`)
                    }
                  >
                    <td className='text-foreground px-6 py-4 text-sm whitespace-nowrap'>
                      {quote.address}
                    </td>
                    <td className='text-foreground px-6 py-4 text-sm whitespace-nowrap'>
                      {quote.systemSizeKw} kW
                    </td>
                    <td className='text-foreground px-6 py-4 text-sm whitespace-nowrap'>
                      ${quote.systemPrice.toLocaleString()}
                    </td>
                    <td className='px-6 py-4 whitespace-nowrap'>
                      <span
                        className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                          quote.riskBand === 'A'
                            ? 'bg-primary/10 text-primary'
                            : quote.riskBand === 'B'
                              ? 'bg-chart-2/10 text-chart-2'
                              : quote.riskBand === 'C'
                                ? 'bg-chart-4/10 text-chart-4'
                                : 'bg-destructive/10 text-destructive'
                        }`}
                      >
                        Band {quote.riskBand}
                      </span>
                    </td>
                    <td className='text-muted-foreground px-6 py-4 text-sm whitespace-nowrap'>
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
