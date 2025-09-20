'use client'

import { FileText, Plus } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

import type { DashboardSidebarProps } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function DashboardSidebar({ session }: DashboardSidebarProps) {
  const pathname = usePathname()

  const userNavigation = [
    {
      name: 'My Quotes',
      href: '/quotes',
      icon: FileText,
    },
    {
      name: 'New Quote',
      href: '/quotes/add',
      icon: Plus,
    },
  ]

  const adminNavigation = [
    {
      name: 'All Quotes',
      href: '/admin/quotes',
      icon: FileText,
    },
  ]

  const navigation =
    session.user.role === 'ADMIN' ? adminNavigation : userNavigation

  return (
    <aside className='bg-sidebar border-sidebar-border min-h-screen w-64 border-r shadow-sm'>
      <nav className='p-6'>
        <ul className='space-y-2'>
          {navigation.map(item => {
            const isActive = pathname === item.href
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center space-x-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <item.icon className='h-5 w-5' />
                  <span>{item.name}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
