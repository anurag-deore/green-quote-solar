// Logging configuration for different environments
export const loggingConfig = {
  development: {
    level: 'debug',
    pretty: true,
    colorize: true,
  },
  production: {
    level: 'info',
    pretty: false,
    colorize: false,
  },
  test: {
    level: 'error',
    pretty: false,
    colorize: false,
  },
} as const

export type LogLevel = 'fatal' | 'error' | 'warn' | 'info' | 'debug' | 'trace'
export type Environment = keyof typeof loggingConfig

export const getLoggingConfig = (env: string = process.env.NODE_ENV || 'development') => {
  const environment = env as Environment
  return loggingConfig[environment] || loggingConfig.development
}
