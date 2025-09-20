import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth/config'
import QuotesDashboard from '@/components/quotes/quotes-dashboard'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function QuotesPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  // If admin tries to access this page, redirect to admin
  if (session.user.role === 'ADMIN') {
    redirect('/admin/quotes')
  }

  return (
    <div className='container mx-auto py-8'>
      <div className='mb-8'>
        <div className='flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0'>
          <div>
            <h1 className='text-foreground text-3xl font-bold'>
              My Solar Quotes
            </h1>
            <p className='text-muted-foreground mt-2'>
              Manage your solar quotes and track your savings
            </p>
          </div>
          <Link href='/quotes/add'>
            <Button className='bg-primary hover:bg-primary/90'>
              New Quote
            </Button>
          </Link>
        </div>
      </div>

      <QuotesDashboard userId={session.user.id} />
    </div>
  )
}
