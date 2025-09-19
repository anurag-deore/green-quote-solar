import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth/config'
import AdminQuotesDashboard from '@/components/admin/admin-quotes-dashboard'

export default async function AdminQuotesPage() {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  // Only admins can access this page
  if (session.user.role !== 'ADMIN') {
    redirect('/quotes')
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Admin - All Quotes
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mt-2">
          Manage all user quotes and system administration
        </p>
      </div>
      
      <AdminQuotesDashboard />
    </div>
  )
}
