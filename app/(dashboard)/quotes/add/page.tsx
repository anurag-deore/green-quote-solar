import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth/config'
import QuoteForm from '@/components/quotes/quote-form'

export default async function AddQuotePage() {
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
      <QuoteForm />
    </div>
  )
}
