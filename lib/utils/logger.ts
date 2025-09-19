// Minimal structured logger
const logger = {
  error: (message: string, data?: any) => {
    console.error(`[ERROR] ${message}`, data ? JSON.stringify(data, null, 2) : '')
  },
  warn: (message: string, data?: any) => {
    console.warn(`[WARN] ${message}`, data ? JSON.stringify(data, null, 2) : '')
  },
  info: (message: string, data?: any) => {
    console.log(`[INFO] ${message}`, data ? JSON.stringify(data, null, 2) : '')
  },
}

// Error logging utility
export const logError = (error: Error, context?: string) => {
  logger.error(`Error: ${error.message}`, { 
    name: error.name, 
    stack: error.stack,
    context 
  })
}

// Security event logging
export const logSecurityEvent = (event: string, data?: any) => {
  logger.warn(`Security: ${event}`, data || {})
}

export default logger
