import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth/config'
import QuotesDashboard from '@/components/quotes/quotes-dashboard'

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
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          My Solar Quotes
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          Manage your solar quotes and track your savings
        </p>
      </div>
      
      <QuotesDashboard userId={session.user.id} />
    </div>
  )
}
