import { Sun } from 'lucide-react'
import Link from 'next/link'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
      <div className="flex min-h-screen">
        {/* Left side - Branding */}
        <div className="hidden lg:flex lg:w-1/2 lg:items-center lg:justify-center">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2 mb-8">
              <Sun className="h-12 w-12 text-green-600" />
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Green Quote
              </h1>
            </div>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-md">
              Your trusted partner for solar energy solutions and financing
            </p>
          </div>
        </div>

        {/* Right side - Auth form */}
        <div className="flex w-full lg:w-1/2 items-center justify-center p-8">
          <div className="w-full max-w-md">
            {/* Mobile branding */}
            <div className="lg:hidden text-center mb-8">
              <Link href="/" className="flex items-center justify-center space-x-2">
                <Sun className="h-8 w-8 text-green-600" />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Green Quote
                </h1>
              </Link>
            </div>
            
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
