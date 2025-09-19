import { getServerSession } from 'next-auth'
import { redirect, notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db/prisma'
import QuoteDetails from '@/components/quotes/quote-details'

interface QuoteDetailPageProps {
  params: {
    id: string
  }
}

export default async function QuoteDetailPage({ params }: QuoteDetailPageProps) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  // If admin tries to access this page, redirect to admin
  if (session.user.role === 'ADMIN') {
    redirect('/admin/quotes')
  }

  const quote = await prisma.quote.findFirst({
    where: {
      id: params.id,
      userId: session.user.id, // Ensure user can only see their own quotes
    },
  })

  if (!quote) {
    notFound()
  }

  return (
    <div className="container mx-auto py-8">
      <QuoteDetails quote={quote} />
    </div>
  )
}
