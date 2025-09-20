'use client'

import { DollarSign, FileText, Search, TrendingUp, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Quote } from '@/lib/types'

export default function AdminQuotesDashboard() {
  const [quotes, setQuotes] = useState<Quote[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [riskBandFilter, setRiskBandFilter] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'date' | 'price' | 'user'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  useEffect(() => {
    const fetchAllQuotes = async () => {
      try {
        const response = await fetch('/api/admin/quotes')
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

    fetchAllQuotes()
  }, [])

  // Filtered and sorted quotes
  const filteredAndSortedQuotes = useMemo(() => {
    const filtered = quotes.filter(quote => {
      const matchesSearch =
        searchTerm === '' ||
        quote.user?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.user?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.address.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesRiskBand =
        riskBandFilter === 'all' || quote.riskBand === riskBandFilter

      return matchesSearch && matchesRiskBand
    })

    // Sort the filtered results
    filtered.sort((a, b) => {
      let comparison = 0

      switch (sortBy) {
        case 'date':
          comparison =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
        case 'price':
          comparison = a.systemPrice - b.systemPrice
          break
        case 'user':
          comparison =
            a.user?.fullName.localeCompare(b.user?.fullName ?? '') ?? 0
          break
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [quotes, searchTerm, riskBandFilter, sortBy, sortOrder])

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <div className='mx-auto h-12 w-12 animate-spin rounded-full border-b-2 border-green-600'></div>
          <p className='text-muted-foreground mt-4'>Loading all quotes...</p>
        </div>
      </div>
    )
  }

  const totalValue = filteredAndSortedQuotes.reduce(
    (sum, quote) => sum + quote.systemPrice,
    0
  )
  const uniqueUsers = new Set(
    filteredAndSortedQuotes.map(quote => quote.user?.email)
  ).size

  return (
    <div className='space-y-6'>
      {/* Admin Stats */}
      <div className='grid grid-cols-1 gap-6 md:grid-cols-4'>
        <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center'>
            <FileText className='text-chart-2 h-8 w-8' />
            <div className='ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                {searchTerm || riskBandFilter !== 'all' ? 'Filtered' : 'Total'}{' '}
                Quotes
              </p>
              <p className='text-foreground text-2xl font-bold'>
                {filteredAndSortedQuotes.length}
                {(searchTerm || riskBandFilter !== 'all') && (
                  <span className='text-muted-foreground ml-1 text-sm'>
                    / {quotes.length}
                  </span>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center'>
            <Users className='text-primary h-8 w-8' />
            <div className='ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Active Users
              </p>
              <p className='text-foreground text-2xl font-bold'>
                {uniqueUsers}
              </p>
            </div>
          </div>
        </div>

        <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center'>
            <DollarSign className='text-chart-4 h-8 w-8' />
            <div className='ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Total Value
              </p>
              <p className='text-foreground text-2xl font-bold'>
                ${totalValue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
          <div className='flex items-center'>
            <TrendingUp className='h-8 w-8 text-purple-600' />
            <div className='ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Avg Quote
              </p>
              <p className='text-foreground text-2xl font-bold'>
                $
                {filteredAndSortedQuotes.length > 0
                  ? Math.round(
                      totalValue / filteredAndSortedQuotes.length
                    ).toLocaleString()
                  : '0'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className='bg-card border-border rounded-lg border p-6 shadow-sm'>
        <div className='flex flex-col items-start justify-between gap-4 md:flex-row md:items-center'>
          <div className='flex flex-1 flex-col gap-4 sm:flex-row'>
            {/* Search */}
            <div className='relative max-w-md flex-1'>
              <Search className='text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform' />
              <Input
                type='text'
                placeholder='Search by name, email, or address...'
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className='pl-10'
              />
            </div>

            {/* Risk Band Filter */}
            <select
              value={riskBandFilter}
              onChange={e => setRiskBandFilter(e.target.value)}
              className='border-input bg-background text-foreground rounded-md border px-3 py-2'
            >
              <option value='all'>All Risk Bands</option>
              <option value='A'>Band A</option>
              <option value='B'>Band B</option>
              <option value='C'>Band C</option>
            </select>
          </div>

          {/* Sort Controls */}
          <div className='flex gap-2'>
            <select
              value={sortBy}
              onChange={e =>
                setSortBy(e.target.value as 'date' | 'price' | 'user')
              }
              className='border-input bg-background text-foreground rounded-md border px-3 py-2'
            >
              <option value='date'>Sort by Date</option>
              <option value='price'>Sort by Price</option>
              <option value='user'>Sort by User</option>
            </select>
            <Button
              variant='outline'
              size='sm'
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
          </div>
        </div>

        {/* Clear Filters */}
        {(searchTerm || riskBandFilter !== 'all') && (
          <div className='border-border mt-4 border-t pt-4'>
            <Button
              variant='outline'
              size='sm'
              onClick={() => {
                setSearchTerm('')
                setRiskBandFilter('all')
              }}
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>

      {/* All Quotes Table */}
      <div className='bg-card border-border rounded-lg border shadow-sm'>
        <div className='border-border border-b px-6 py-4'>
          <h2 className='text-foreground text-lg font-semibold'>
            All User Quotes
          </h2>
        </div>

        {filteredAndSortedQuotes.length === 0 ? (
          <div className='py-12 text-center'>
            <FileText className='text-muted-foreground mx-auto mb-4 h-12 w-12' />
            <h3 className='text-foreground mb-2 text-lg font-medium'>
              No quotes found
            </h3>
            <p className='text-muted-foreground'>
              {quotes.length === 0
                ? 'No users have created quotes yet'
                : 'No quotes match your current filters'}
            </p>
          </div>
        ) : (
          <div className='overflow-x-auto'>
            <table className='divide-border min-w-full divide-y'>
              <thead className='bg-muted'>
                <tr>
                  <th className='text-muted-foreground px-6 py-3 text-left text-xs font-medium tracking-wider uppercase'>
                    User
                  </th>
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
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className='bg-card divide-border divide-y'>
                {filteredAndSortedQuotes.map(quote => (
                  <tr
                    key={quote.id}
                    className='hover:bg-muted cursor-pointer'
                    onClick={() =>
                      (window.location.href = `/admin/quotes/${quote.id}`)
                    }
                  >
                    <td className='px-6 py-4 whitespace-nowrap'>
                      <div className='text-foreground text-sm'>
                        {quote.user?.fullName}
                      </div>
                      <div className='text-muted-foreground text-sm'>
                        {quote.user?.email}
                      </div>
                    </td>
                    <td className='text-foreground px-6 py-4 text-sm whitespace-nowrap'>
                      {quote.address}
                    </td>
                    <td className='text-foreground px-6 py-4 text-sm whitespace-nowrap'>
                      {quote.systemSizeKw} kW
                    </td>
                    <td className='text-foreground px-6 py-4 text-sm whitespace-nowrap'>
                      ${quote.systemPrice.toLocaleString()}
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
