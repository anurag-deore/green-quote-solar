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
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4'>
        <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
          <div className='flex items-center'>
            <FileText className='text-chart-2 h-6 w-6 sm:h-8 sm:w-8' />
            <div className='ml-3 sm:ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                {searchTerm || riskBandFilter !== 'all' ? 'Filtered' : 'Total'}{' '}
                Quotes
              </p>
              <p className='text-foreground text-xl font-bold sm:text-2xl'>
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

        <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
          <div className='flex items-center'>
            <Users className='text-primary h-6 w-6 sm:h-8 sm:w-8' />
            <div className='ml-3 sm:ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Active Users
              </p>
              <p className='text-foreground text-xl font-bold sm:text-2xl'>
                {uniqueUsers}
              </p>
            </div>
          </div>
        </div>

        <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
          <div className='flex items-center'>
            <DollarSign className='text-chart-4 h-6 w-6 sm:h-8 sm:w-8' />
            <div className='ml-3 sm:ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Total Value
              </p>
              <p className='text-foreground text-xl font-bold sm:text-2xl'>
                ${totalValue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
          <div className='flex items-center'>
            <TrendingUp className='h-6 w-6 text-purple-600 sm:h-8 sm:w-8' />
            <div className='ml-3 sm:ml-4'>
              <p className='text-muted-foreground text-sm font-medium'>
                Avg Quote
              </p>
              <p className='text-foreground text-xl font-bold sm:text-2xl'>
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
      <div className='bg-card border-border rounded-lg border p-4 shadow-sm sm:p-6'>
        <div className='flex flex-col gap-4'>
          <div className='flex flex-col gap-4 sm:flex-row sm:items-center'>
            {/* Search */}
            <div className='relative flex-1'>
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
              className='border-input bg-background text-foreground w-full rounded-md border px-3 py-2 sm:w-auto'
            >
              <option value='all'>All Risk Bands</option>
              <option value='A'>Band A</option>
              <option value='B'>Band B</option>
              <option value='C'>Band C</option>
            </select>
          </div>

          {/* Sort Controls */}
          <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
            <div className='flex gap-2'>
              <select
                value={sortBy}
                onChange={e =>
                  setSortBy(e.target.value as 'date' | 'price' | 'user')
                }
                className='border-input bg-background text-foreground flex-1 rounded-md border px-3 py-2 sm:flex-none'
              >
                <option value='date'>Sort by Date</option>
                <option value='price'>Sort by Price</option>
                <option value='user'>Sort by User</option>
              </select>
              <Button
                variant='outline'
                size='sm'
                onClick={() =>
                  setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
                }
                className='px-3'
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
            </div>

            {/* Clear Filters */}
            {(searchTerm || riskBandFilter !== 'all') && (
              <Button
                variant='outline'
                size='sm'
                onClick={() => {
                  setSearchTerm('')
                  setRiskBandFilter('all')
                }}
                className='w-full sm:w-auto'
              >
                Clear Filters
              </Button>
            )}
          </div>
        </div>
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
          <>
            {/* Desktop Table */}
            <div className='hidden overflow-x-auto lg:block'>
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

            {/* Mobile/Tablet Cards */}
            <div className='space-y-4 p-4 lg:hidden'>
              {filteredAndSortedQuotes.map(quote => (
                <div
                  key={quote.id}
                  className='bg-muted/50 border-border hover:bg-muted cursor-pointer rounded-lg border p-4 transition-colors'
                  onClick={() =>
                    (window.location.href = `/admin/quotes/${quote.id}`)
                  }
                >
                  <div className='space-y-3'>
                    <div className='flex items-start justify-between'>
                      <div className='min-w-0 flex-1'>
                        <h3 className='text-foreground font-medium'>
                          {quote.user?.fullName}
                        </h3>
                        <p className='text-muted-foreground truncate text-sm'>
                          {quote.user?.email}
                        </p>
                      </div>
                      <span className='text-muted-foreground ml-2 text-sm'>
                        {new Date(quote.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className='space-y-2'>
                      <div>
                        <p className='text-muted-foreground text-sm'>Address</p>
                        <p className='text-foreground text-sm font-medium'>
                          {quote.address}
                        </p>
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
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
