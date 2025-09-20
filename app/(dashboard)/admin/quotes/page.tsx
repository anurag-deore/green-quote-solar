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
        <h1 className="text-3xl font-bold text-foreground">
          Admin - All Quotes
        </h1>
        <p className="text-muted-foreground mt-2">
          Manage all user quotes and system administration
        </p>
      </div>
      
      <AdminQuotesDashboard />
    </div>
  )
}
