'use client'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Zap, Sun, DollarSign } from 'lucide-react'

export default function HeroSection() {
  const { data: session, status } = useSession()
  const router = useRouter()

  const handleGetQuote = () => {
    if (status === 'loading') return

    if (!session) {
      // Not logged in - redirect to login
      router.push('/login')
    } else if (session.user.role === 'ADMIN') {
      // Admin user - redirect to admin quotes
      router.push('/admin/quotes')
    } else {
      // Regular user - redirect to user quotes
      router.push('/quotes')
    }
  }

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
      <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-6xl">
            Go Solar with{' '}
            <span className="text-green-600 dark:text-green-400">Green Quote</span>
          </h1>
          <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
            Get instant solar quotes, compare financing options, and start saving on your energy bills today. 
            Join thousands of homeowners who have made the switch to clean, renewable energy.
          </p>
          
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button 
              onClick={handleGetQuote}
              size="lg"
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Loading...' : 'Get Your Quote'}
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              className="px-8 py-3 text-lg"
              onClick={() => router.push('/register')}
            >
              Create Account
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3 lg:gap-y-16">
            <div className="relative pl-16">
              <dt className="text-base font-semibold leading-7 text-gray-900 dark:text-white">
                <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-green-600">
                  <Sun className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                Clean Energy
              </dt>
              <dd className="mt-2 text-base leading-7 text-gray-600 dark:text-gray-300">
                Harness the power of the sun with high-efficiency solar panels designed for your home.
              </dd>
            </div>
            <div className="relative pl-16">
              <dt className="text-base font-semibold leading-7 text-gray-900 dark:text-white">
                <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-green-600">
                  <DollarSign className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                Save Money
              </dt>
              <dd className="mt-2 text-base leading-7 text-gray-600 dark:text-gray-300">
                Reduce your electricity bills by up to 90% with our competitive financing options.
              </dd>
            </div>
            <div className="relative pl-16">
              <dt className="text-base font-semibold leading-7 text-gray-900 dark:text-white">
                <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-green-600">
                  <Zap className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                Instant Quotes
              </dt>
              <dd className="mt-2 text-base leading-7 text-gray-600 dark:text-gray-300">
                Get personalized solar quotes in minutes with our advanced pricing calculator.
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
