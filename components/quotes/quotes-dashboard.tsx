'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { FileText, DollarSign } from 'lucide-react'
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
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6'>
        <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
          <div className='flex items-center'>
            <FileText className='text-primary h-6 w-6 sm:h-8 sm:w-8' />
            <div className='ml-3 sm:ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Total Quotes
              </p>
              <p className='text-foreground text-xl font-bold sm:text-2xl'>
                {quotes.length}
              </p>
            </div>
          </div>
        </div>

        <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
          <div className='flex items-center'>
            <DollarSign className='text-primary h-6 w-6 sm:h-8 sm:w-8' />
            <div className='ml-3 sm:ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Total Value
              </p>
              <p className='text-foreground text-xl font-bold sm:text-2xl'>
                $
                {quotes
                  .reduce((sum, quote) => sum + quote.systemPrice, 0)
                  .toLocaleString()}
              </p>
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
          <>
            {/* Desktop Table */}
            <div className='hidden overflow-x-auto md:block'>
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

            {/* Mobile Cards */}
            <div className='space-y-4 p-4 md:hidden'>
              {quotes.map(quote => (
                <div
                  key={quote.id}
                  className='bg-muted/50 border-border hover:bg-muted cursor-pointer rounded-lg border p-4 transition-colors'
                  onClick={() => (window.location.href = `/quotes/${quote.id}`)}
                >
                  <div className='space-y-3'>
                    <div className='flex items-start justify-between'>
                      <div className='min-w-0 flex-1'>
                        <h3 className='text-foreground truncate font-medium'>
                          {quote.address}
                        </h3>
                        <p className='text-muted-foreground text-sm'>
                          {new Date(quote.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`ml-2 inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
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
                    </div>

                    <div className='grid grid-cols-2 gap-4 text-sm'>
                      <div>
                        <p className='text-muted-foreground'>System Size</p>
                        <p className='text-foreground font-medium'>
                          {quote.systemSizeKw} kW
                        </p>
                      </div>
                      <div>
                        <p className='text-muted-foreground'>Price</p>
                        <p className='text-foreground font-medium'>
                          ${quote.systemPrice.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
