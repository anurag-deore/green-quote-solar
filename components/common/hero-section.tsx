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
    <div className='from-muted/20 to-accent/20 relative overflow-hidden bg-gradient-to-br'>
      <div className='mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:px-8'>
        <div className='mx-auto max-w-2xl text-center'>
          <h1 className='text-foreground text-4xl font-bold tracking-tight sm:text-6xl'>
            Go Solar with <span className='text-primary'>Green Quote</span>
          </h1>
          <p className='text-muted-foreground mt-6 text-lg leading-8'>
            Get instant solar quotes, compare financing options, and start
            saving on your energy bills today. Join thousands of homeowners who
            have made the switch to clean, renewable energy.
          </p>

          <div className='mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6'>
            <Button
              onClick={handleGetQuote}
              size='lg'
              className='w-full px-8 py-3 text-base sm:w-auto sm:text-lg'
              disabled={status === 'loading'}
            >
              {status === 'loading' ? 'Loading...' : 'Get Your Quote'}
            </Button>
            <Button
              variant='outline'
              size='lg'
              className='w-full px-8 py-3 text-base sm:w-auto sm:text-lg'
              onClick={() => router.push('/register')}
            >
              Create Account
            </Button>
          </div>
        </div>

        {/* Features */}
        <div className='mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl'>
          <dl className='grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-3 lg:gap-y-16'>
            <div className='relative pl-16'>
              <dt className='text-foreground text-base leading-7 font-semibold'>
                <div className='bg-primary absolute top-0 left-0 flex h-10 w-10 items-center justify-center rounded-lg'>
                  <Sun className='h-6 w-6 text-white' aria-hidden='true' />
                </div>
                Clean Energy
              </dt>
              <dd className='text-muted-foreground mt-2 text-base leading-7'>
                Harness the power of the sun with high-efficiency solar panels
                designed for your home.
              </dd>
            </div>
            <div className='relative pl-16'>
              <dt className='text-foreground text-base leading-7 font-semibold'>
                <div className='bg-primary absolute top-0 left-0 flex h-10 w-10 items-center justify-center rounded-lg'>
                  <DollarSign
                    className='h-6 w-6 text-white'
                    aria-hidden='true'
                  />
                </div>
                Save Money
              </dt>
              <dd className='text-muted-foreground mt-2 text-base leading-7'>
                Reduce your electricity bills by up to 90% with our competitive
                financing options.
              </dd>
            </div>
            <div className='relative pl-16'>
              <dt className='text-foreground text-base leading-7 font-semibold'>
                <div className='bg-primary absolute top-0 left-0 flex h-10 w-10 items-center justify-center rounded-lg'>
                  <Zap className='h-6 w-6 text-white' aria-hidden='true' />
                </div>
                Instant Quotes
              </dt>
              <dd className='text-muted-foreground mt-2 text-base leading-7'>
                Get personalized solar quotes in minutes with our advanced
                pricing calculator.
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  )
}
