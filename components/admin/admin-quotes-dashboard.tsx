'use client'

import { useState, useEffect, useMemo } from 'react'
import { FileText, Users, DollarSign, TrendingUp, Search, Filter } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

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
  user: {
    fullName: string
    email: string
  }
}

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
      } catch (error) {
        console.error('Failed to fetch quotes:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAllQuotes()
  }, [])

  // Filtered and sorted quotes
  const filteredAndSortedQuotes = useMemo(() => {
    const filtered = quotes.filter(quote => {
      const matchesSearch = searchTerm === '' || 
        quote.user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quote.address.toLowerCase().includes(searchTerm.toLowerCase())
      
      const matchesRiskBand = riskBandFilter === 'all' || quote.riskBand === riskBandFilter
      
      return matchesSearch && matchesRiskBand
    })

    // Sort the filtered results
    filtered.sort((a, b) => {
      let comparison = 0
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
        case 'price':
          comparison = a.systemPrice - b.systemPrice
          break
        case 'user':
          comparison = a.user.fullName.localeCompare(b.user.fullName)
          break
      }
      
      return sortOrder === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [quotes, searchTerm, riskBandFilter, sortBy, sortOrder])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading all quotes...</p>
        </div>
      </div>
    )
  }

  const totalValue = filteredAndSortedQuotes.reduce((sum, quote) => sum + quote.systemPrice, 0)
  const uniqueUsers = new Set(filteredAndSortedQuotes.map(quote => quote.user.email)).size

  return (
    <div className="space-y-6">
      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-chart-2" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">
                {searchTerm || riskBandFilter !== 'all' ? 'Filtered' : 'Total'} Quotes
              </p>
              <p className="text-2xl font-bold text-foreground">
                {filteredAndSortedQuotes.length}
                {(searchTerm || riskBandFilter !== 'all') && (
                  <span className="text-sm text-muted-foreground ml-1">/ {quotes.length}</span>
                )}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-primary" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Active Users</p>
              <p className="text-2xl font-bold text-foreground">{uniqueUsers}</p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-chart-4" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Total Value</p>
              <p className="text-2xl font-bold text-foreground">
                ${totalValue.toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-sm border border-border">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-muted-foreground">Avg Quote</p>
              <p className="text-2xl font-bold text-foreground">
                ${filteredAndSortedQuotes.length > 0 ? Math.round(totalValue / filteredAndSortedQuotes.length).toLocaleString() : '0'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-card rounded-lg shadow-sm border border-border p-6">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 flex-1">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search by name, email, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Risk Band Filter */}
            <select
              value={riskBandFilter}
              onChange={(e) => setRiskBandFilter(e.target.value)}
              className="px-3 py-2 border border-input rounded-md bg-background text-foreground"
            >
              <option value="all">All Risk Bands</option>
              <option value="A">Band A</option>
              <option value="B">Band B</option>
              <option value="C">Band C</option>
            </select>
          </div>

          {/* Sort Controls */}
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'date' | 'price' | 'user')}
              className="px-3 py-2 border border-input rounded-md bg-background text-foreground"
            >
              <option value="date">Sort by Date</option>
              <option value="price">Sort by Price</option>
              <option value="user">Sort by User</option>
            </select>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            >
              {sortOrder === 'asc' ? '↑' : '↓'}
            </Button>
          </div>
        </div>

        {/* Clear Filters */}
        {(searchTerm || riskBandFilter !== 'all') && (
          <div className="mt-4 pt-4 border-t border-border">
            <Button
              variant="outline"
              size="sm"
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
      <div className="bg-card rounded-lg shadow-sm border border-border">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">All User Quotes</h2>
        </div>
        
        {filteredAndSortedQuotes.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No quotes found</h3>
            <p className="text-muted-foreground">
              {quotes.length === 0 
                ? "No users have created quotes yet" 
                : "No quotes match your current filters"
              }
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border">
              <thead className="bg-muted">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    User
                  </th>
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
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-card divide-y divide-border">
                {filteredAndSortedQuotes.map((quote) => (
                  <tr 
                    key={quote.id} 
                    className="hover:bg-muted cursor-pointer" 
                    onClick={() => window.location.href = `/admin/quotes/${quote.id}`}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-foreground">{quote.user.fullName}</div>
                      <div className="text-sm text-muted-foreground">{quote.user.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {quote.address}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      {quote.systemSizeKw} kW
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                      ${quote.systemPrice.toLocaleString()}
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
