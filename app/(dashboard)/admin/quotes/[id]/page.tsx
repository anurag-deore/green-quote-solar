import { getServerSession } from 'next-auth'
import { redirect, notFound } from 'next/navigation'
import { authOptions } from '@/lib/auth/config'
import { prisma } from '@/lib/db/prisma'
import AdminQuoteDetails from '@/components/admin/admin-quote-details'
import type { AdminQuoteDetailPageProps } from '@/lib/types'

export default async function AdminQuoteDetailPage({
  params,
}: AdminQuoteDetailPageProps) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  // Only admins can access this page
  if (session.user.role !== 'ADMIN') {
    redirect('/quotes')
  }

  const { id } = await params

  const quote = await prisma.quote.findUnique({
    where: {
      id,
    },
    include: {
      user: {
        select: {
          fullName: true,
          email: true,
        },
      },
    },
  })

  if (!quote) {
    notFound()
  }

  return (
    <div className='container mx-auto py-8'>
      <AdminQuoteDetails quote={quote} />
    </div>
  )
}
