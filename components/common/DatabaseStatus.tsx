'use client'

import { useEffect, useState } from 'react'

interface HealthStatus {
  status: 'healthy' | 'unhealthy'
  database: 'connected' | 'disconnected'
  timestamp: string
  error?: string
}

export default function DatabaseStatus() {
  const [status, setStatus] = useState<HealthStatus | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkDatabaseConnection = async () => {
      try {
        const response = await fetch('/api/health')
        const data = await response.json()
        setStatus(data)
      } catch (error) {
        setStatus({
          status: 'unhealthy',
          database: 'disconnected',
          timestamp: new Date().toISOString(),
          error: 'Failed to fetch health status'
        })
      } finally {
        setLoading(false)
      }
    }

    checkDatabaseConnection()
    
    // Check every 30 seconds
    const interval = setInterval(checkDatabaseConnection, 30000)
    
    return () => clearInterval(interval)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
        <div className="w-3 h-3 bg-yellow-500 rounded-full animate-pulse"></div>
        <span className="text-sm font-medium">Checking database connection...</span>
      </div>
    )
  }

  if (!status) {
    return (
      <div className="flex items-center gap-2 p-4 bg-red-100 dark:bg-red-900/20 rounded-lg">
        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
        <span className="text-sm font-medium text-red-700 dark:text-red-400">
          Unable to check database status
        </span>
      </div>
    )
  }

  const isHealthy = status.status === 'healthy'
  const bgColor = isHealthy 
    ? 'bg-green-100 dark:bg-green-900/20' 
    : 'bg-red-100 dark:bg-red-900/20'
  const textColor = isHealthy 
    ? 'text-green-700 dark:text-green-400' 
    : 'text-red-700 dark:text-red-400'
  const dotColor = isHealthy ? 'bg-green-500' : 'bg-red-500'

  return (
    <div className={`flex items-center gap-2 p-4 ${bgColor} rounded-lg`}>
      <div className={`w-3 h-3 ${dotColor} rounded-full`}></div>
      <div className="flex flex-col">
        <span className={`text-sm font-medium ${textColor}`}>
          Database: {status.database}
        </span>
        {status.error && (
          <span className={`text-xs ${textColor} opacity-75`}>
            Error: {status.error}
          </span>
        )}
        <span className="text-xs text-gray-500 dark:text-gray-400">
          Last checked: {new Date(status.timestamp).toLocaleTimeString()}
        </span>
      </div>
    </div>
  )
}
