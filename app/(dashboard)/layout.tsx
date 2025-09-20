import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from '@/lib/auth/config'
import DashboardHeader from '@/components/dashboard/dashboard-header'
import DashboardSidebar from '@/components/dashboard/dashboard-sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect('/login')
  }

  return (
    <div className='bg-muted/30 min-h-screen'>
      <DashboardHeader session={session} />
      <div className='flex'>
        <DashboardSidebar session={session} />
        <main className='flex-1 p-4 sm:p-6 lg:ml-0'>{children}</main>
      </div>
    </div>
  )
}
